import shap
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import numpy as np
import os

class ModelExplainer:
    def __init__(self, model_path, model_name="FacebookAI/xlm-roberta-base"):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Initializing explainer on {self.device}...")
        
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)
        
        if os.path.exists(model_path):
            self.model.load_state_dict(torch.load(model_path, map_location=self.device))
        else:
            print(f"Warning: Model path {model_path} not found. Using pre-trained weights.")
            
        self.model = self.model.to(self.device)
        self.model.eval()
    
    def predict_proba(self, texts):
        """Probability prediction function for SHAP"""
        # Ensure texts is a list of strings (SHAP might pass numpy arrays)
        if not isinstance(texts, list):
            texts = texts.tolist() if hasattr(texts, 'tolist') else list(texts)
            
        inputs = self.tokenizer(texts, padding=True, truncation=True, max_length=512, return_tensors="pt").to(self.device)
        with torch.no_grad():
            outputs = self.model(**inputs)
            probs = torch.softmax(outputs.logits, dim=1)
        return probs.cpu().numpy()

    def explain(self, text):
        """Explain a prediction using SHAP and return structured contributions"""
        
        def model_predict(texts):
            return self.predict_proba(texts)[:, 1] # Probability of "Fake"

        # Using Partition explainer with Text masker for efficiency with Transformers
        masker = shap.maskers.Text(self.tokenizer)
        explainer = shap.Explainer(model_predict, masker)
        
        # Explain the prediction
        shap_values = explainer([text])
        
        # Extract tokens and their importance scores
        # shap_values[0].data contains the tokens
        # shap_values[0].values contains the SHAP scores
        
        tokens = shap_values[0].data
        scores = shap_values[0].values
        
        contributions = []
        for token, score in zip(tokens, scores):
            # Clean up token if needed (remove special chars from tokenizer)
            clean_token = token.strip()
            if clean_token:
                contributions.append({
                    "token": clean_token,
                    "score": float(score)
                })
        
        return contributions

if __name__ == "__main__":
    # Example usage
    en_model = "ml/models/en_best.pt"
    explainer = ModelExplainer(en_model)
    sample = "The moon is made of green cheese."
    print(f"Explaining: {sample}")
    contributions = explainer.explain(sample)
    
    for c in contributions[:10]:
        print(f"{c['token']}: {c['score']:.4f}")
