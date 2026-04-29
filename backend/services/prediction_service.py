import torch
import os
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from ml.explainability import ModelExplainer
from models.schemas import PredictionResponse, ExplanationResponse, SHAPContribution
from langdetect import detect, DetectorFactory

# Set seed for reproducible language detection
DetectorFactory.seed = 42

from pathlib import Path

class PredictionService:
    def __init__(self, model_dir=None):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        if model_dir is None:
            # Robustly find the project root (3 levels up from backend/services/prediction_service.py)
            root_dir = Path(__file__).resolve().parent.parent.parent
            self.model_dir = root_dir / "ml" / "models"
        else:
            self.model_dir = Path(model_dir)
            
        print(f"Model Directory set to: {self.model_dir.absolute()}")
        self.models = {}
        self.explainers = {}
        self.tokenizer = None
        self.base_model_name = "FacebookAI/xlm-roberta-base"
        
        # Load default tokenizer
        print("Loading tokenizer...")
        self.tokenizer = AutoTokenizer.from_pretrained(self.base_model_name)
        
    def _get_model_path(self, lang):
        return self.model_dir / f"{lang}_best.pt"

    def _load_model(self, lang):
        """Lazy load model for a specific language"""
        if lang in self.models:
            return self.models[lang]
        
        model_path = self._get_model_path(lang)
        print(f"Checking for {lang} model at: {model_path.absolute()}")
        
        model = AutoModelForSequenceClassification.from_pretrained(self.base_model_name, num_labels=2)
        if model_path.exists():
            model.load_state_dict(torch.load(str(model_path), map_location=self.device))
            print(f"✅ Successfully loaded fine-tuned {lang} model.")
        else:
            print(f"⚠️ Warning: Fine-tuned {lang} model not found. Using base model (zero-shot).")
        
        model = model.to(self.device)
        model.eval()
        self.models[lang] = model
        return model

    def _load_explainer(self, lang):
        """Lazy load explainer for a specific language"""
        if lang in self.explainers:
            return self.explainers[lang]
        
        model_path = self._get_model_path(lang)
        explainer = ModelExplainer(str(model_path), model_name=self.base_model_name)
        self.explainers[lang] = explainer
        return explainer

    def predict(self, text, lang="auto"):
        if lang == "auto":
            try:
                lang = detect(text)
                if lang not in ["en", "ur"]:
                    lang = "en" # Fallback
            except:
                lang = "en"
                
        model = self._load_model(lang)
        
        inputs = self.tokenizer(text, truncation=True, padding=True, max_length=512, return_tensors="pt")
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        
        with torch.no_grad():
            outputs = model(**inputs)
            probs = torch.softmax(outputs.logits, dim=1)[0].cpu().numpy()
            
        pred_idx = probs.argmax()
        confidence = float(probs[pred_idx])
        is_fake = bool(pred_idx == 1)
        label = "Fake" if is_fake else "Real"
        
        return PredictionResponse(
            is_fake=is_fake,
            confidence=confidence,
            label=label,
            language=lang
        )

    def explain(self, text, lang="auto"):
        # First get prediction to determine language if auto
        prediction = self.predict(text, lang)
        detected_lang = prediction.language
        
        explainer = self._load_explainer(detected_lang)
        
        contributions_raw = explainer.explain(text)
        
        contributions = [
            SHAPContribution(token=c["token"], score=c["score"])
            for c in contributions_raw
        ]
        
        # Generate a human-readable summary
        top_fake = sorted([c for c in contributions if c.score > 0], key=lambda x: x.score, reverse=True)[:3]
        top_real = sorted([c for c in contributions if c.score < 0], key=lambda x: x.score)[:3]
        
        explanation_text = f"The model identified this as {prediction.label}."
        if prediction.is_fake and top_fake:
            explanation_text += f" Key indicators of misinformation include terms like: {', '.join([f'\'{c.token}\'' for c in top_fake])}."
        elif not prediction.is_fake and top_real:
            explanation_text += f" Factual patterns were strongly associated with terms like: {', '.join([f'\'{c.token}\'' for c in top_real])}."
            
        return ExplanationResponse(
            prediction=prediction,
            contributions=contributions,
            explanation_text=explanation_text
        )

# Global instance
prediction_service = PredictionService()
