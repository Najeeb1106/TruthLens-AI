# TruthLens AI - Technical Roadmap & Implementation Guide

## Quick Reference for Development

---

## Phase 1: Environment Setup (Day 1)

### 1.1 Python Environment

```bash
# Create virtual environment
python3.11 -m venv truthlens_env
source truthlens_env/bin/activate  # On Windows: truthlens_env\Scripts\activate

# Core ML stack
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
pip install transformers==4.36.0
pip install datasets==2.16.0
pip install numpy pandas scikit-learn

# Explainability
pip install shap==0.44.0
pip install matplotlib seaborn

# Language detection
pip install fasttext

# Backend
pip install fastapi==0.104.1
pip install uvicorn==0.24.0
pip install pydantic==2.5.0
pip install pymongo==4.6.0
pip install python-jose[cryptography]==3.3.0
pip install python-dotenv==1.0.0

# Testing
pip install pytest==7.4.3
pip install httpx==0.25.0

# Save dependencies
pip freeze > requirements.txt
```

### 1.2 Directory Structure

```bash
mkdir -p truthlens-ai/{frontend,backend,ml/{models,data,scripts}}
cd truthlens-ai

# Initialize Git
git init
git config user.name "Najeeb Ullah"
git config user.email "najeeb@codrix.dev"

# Create .gitignore
cat > .gitignore << 'EOF'
# Python
__pycache__/
*.py[cod]
*$py.class
*.egg-info/
dist/
build/

# ML models & data
ml/models/*.pt
ml/models/*.bin
ml/data/*.csv
ml/data/*.pkl

# Environment
.env
.env.local
truthlens_env/

# IDE
.vscode/
.idea/
*.swp
*.swo

# Frontend
node_modules/
.next/
out/

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/

# Secrets
secrets.json
*.pem
EOF

git add .gitignore
git commit -m "Initial commit: project setup"
```

### 1.3 Environment Variables

```bash
cat > .env.example << 'EOF'
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/truthlens?retryWrites=true

# JWT
JWT_SECRET_KEY=your-super-secret-key-minimum-32-chars-long
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# API
API_HOST=0.0.0.0
API_PORT=8000
API_CORS_ORIGINS=["http://localhost:3000","https://yourfrontend.vercel.app"]

# ML Model
MODEL_DEVICE=cuda  # or cpu
BATCH_SIZE=16
MAX_SEQ_LENGTH=512

# Logging
LOG_LEVEL=INFO

# Feature flags
ENABLE_SHAP_EXPLANATIONS=true
CACHE_SHAP_RESULTS=true
EOF

# Create actual .env (never commit this)
cp .env.example .env
# Edit .env with real values
```

---

## Phase 2: Data Acquisition & Preprocessing (Week 1-2)

### 2.1 Download Datasets

```python
# scripts/download_datasets.py
import os
from datasets import load_dataset
import pandas as pd

def download_english_dataset():
    """Download LIAR dataset from Hugging Face"""
    print("Downloading LIAR dataset...")
    liar = load_dataset("liar")
    
    # LIAR has fine-grained labels (6 classes), map to binary
    label_map = {
        "true": 0,
        "mostly-true": 0,
        "half-true": 1,
        "barely-true": 1,
        "false": 1,
        "pants-fire": 1
    }
    
    # Convert to binary
    for split in ["train", "validation", "test"]:
        df = liar[split].to_pandas()
        df["label"] = df["label"].map(label_map)
        
        # Save
        os.makedirs("ml/data/english", exist_ok=True)
        df.to_csv(f"ml/data/english/{split}.csv", index=False)
        print(f"Saved {split}: {len(df)} samples")
        print(f"  Real: {(df['label']==0).sum()}, Fake: {(df['label']==1).sum()}")
    
    return liar

def download_urdu_dataset():
    """
    FakUR dataset: 
    Download from: https://github.com/MahnazKarimi/FakUR
    Manual download required; place in ml/data/urdu/
    """
    print("Urdu dataset requires manual download from GitHub")
    print("1. Go to: https://github.com/MahnazKarimi/FakUR")
    print("2. Download Urdu_Fake.csv and Urdu_Authentic.csv")
    print("3. Place in ml/data/urdu/")
    
    # Load manually downloaded files
    fake_df = pd.read_csv("ml/data/urdu/Urdu_Fake.csv")
    real_df = pd.read_csv("ml/data/urdu/Urdu_Authentic.csv")
    
    fake_df["label"] = 1
    real_df["label"] = 0
    
    urdu_df = pd.concat([fake_df, real_df], ignore_index=True)
    print(f"Loaded {len(urdu_df)} Urdu samples")
    print(f"  Real: {(urdu_df['label']==0).sum()}, Fake: {(urdu_df['label']==1).sum()}")
    
    # Check class balance
    balance = urdu_df["label"].value_counts(normalize=True)
    print(f"Class distribution: {balance.to_dict()}")
    
    return urdu_df

if __name__ == "__main__":
    en_data = download_english_dataset()
    ur_data = download_urdu_dataset()
```

### 2.2 Data Preprocessing & Validation

```python
# ml/scripts/preprocess_data.py
import unicodedata
import re
import pandas as pd
from sklearn.model_selection import train_test_split

class TextPreprocessor:
    """Handle English and Urdu text normalization"""
    
    @staticmethod
    def normalize_urdu(text: str) -> str:
        """Normalize Urdu text"""
        if not isinstance(text, str):
            return ""
        
        # Unicode normalization (NFKC handles Urdu combining characters)
        text = unicodedata.normalize('NFKC', text)
        
        # Remove diacritical marks (zabar, zer, pesh)
        urdu_diacritics = re.compile(r'[\u064B-\u065F]')
        text = urdu_diacritics.sub('', text)
        
        # Remove URLs
        text = re.sub(r'http\S+|www\S+', '', text)
        
        # Remove mentions and hashtags
        text = re.sub(r'@\S+|#\S+', '', text)
        
        # Remove extra whitespace
        text = ' '.join(text.split())
        
        # Keep Urdu characters, numbers, and common punctuation
        # Allow Arabic/Urdu script + numbers + space + basic punctuation
        text = re.sub(r'[^\u0600-\u06FF\u0750-\u077F0-9\s\.\,\!\?]', '', text)
        
        return text.strip()
    
    @staticmethod
    def normalize_english(text: str) -> str:
        """Normalize English text"""
        if not isinstance(text, str):
            return ""
        
        # Remove URLs
        text = re.sub(r'http\S+|www\S+', '', text)
        
        # Remove mentions and hashtags
        text = re.sub(r'@\S+|#\S+', '', text)
        
        # Remove extra whitespace
        text = ' '.join(text.split())
        
        # Lowercase
        text = text.lower()
        
        return text.strip()
    
    @staticmethod
    def detect_language(text: str) -> str:
        """Detect language (simple heuristic)"""
        urdu_chars = len(re.findall(r'[\u0600-\u06FF\u0750-\u077F]', text))
        total_chars = len(re.findall(r'[\w\u0600-\u06FF]', text))
        
        if total_chars == 0:
            return "unknown"
        
        if urdu_chars / total_chars > 0.3:
            return "ur"
        return "en"

def prepare_dataset(csv_path: str, language: str, test_size=0.15, val_size=0.15):
    """Prepare train/val/test splits with preprocessing"""
    
    preprocessor = TextPreprocessor()
    normalize_fn = preprocessor.normalize_urdu if language == "ur" else preprocessor.normalize_english
    
    # Load data
    df = pd.read_csv(csv_path)
    
    # Expected columns: "text" and "label" (0=real, 1=fake)
    required_cols = ["text", "label"]
    if not all(col in df.columns for col in required_cols):
        print(f"Warning: Expected columns {required_cols}, found {df.columns.tolist()}")
        # Try to auto-detect text column
        text_col = next((c for c in df.columns if c in ["text", "content", "article", "claim"]), None)
        if text_col:
            df = df.rename(columns={text_col: "text"})
    
    # Remove duplicates
    initial_len = len(df)
    df = df.drop_duplicates(subset=["text"])
    print(f"Removed {initial_len - len(df)} duplicates")
    
    # Preprocessing
    df["text"] = df["text"].apply(normalize_fn)
    
    # Remove empty texts
    df = df[df["text"].str.len() > 10]
    
    # Check class balance
    print(f"\nClass distribution (before split):")
    print(df["label"].value_counts())
    
    # Stratified split
    train, temp = train_test_split(df, test_size=val_size+test_size, 
                                    stratify=df["label"], random_state=42)
    val, test = train_test_split(temp, test_size=test_size/(val_size+test_size),
                                 stratify=temp["label"], random_state=42)
    
    print(f"\nData split:")
    print(f"  Train: {len(train)} ({len(train)/len(df)*100:.1f}%)")
    print(f"  Val:   {len(val)} ({len(val)/len(df)*100:.1f}%)")
    print(f"  Test:  {len(test)} ({len(test)/len(df)*100:.1f}%)")
    
    # Save splits
    output_dir = f"ml/data/{language}_splits"
    import os
    os.makedirs(output_dir, exist_ok=True)
    
    train.to_csv(f"{output_dir}/train.csv", index=False)
    val.to_csv(f"{output_dir}/val.csv", index=False)
    test.to_csv(f"{output_dir}/test.csv", index=False)
    
    print(f"\nSaved to {output_dir}/")
    
    # Statistics
    avg_len = df["text"].str.split().str.len().mean()
    max_len = df["text"].str.split().str.len().max()
    print(f"\nText statistics:")
    print(f"  Avg length: {avg_len:.0f} tokens")
    print(f"  Max length: {max_len} tokens")
    print(f"  95th percentile: {df['text'].str.split().str.len().quantile(0.95):.0f} tokens")

if __name__ == "__main__":
    print("=" * 60)
    print("Preparing English dataset")
    print("=" * 60)
    prepare_dataset("ml/data/english/train.csv", language="en")
    
    print("\n" + "=" * 60)
    print("Preparing Urdu dataset")
    print("=" * 60)
    prepare_dataset("ml/data/urdu/urdu_combined.csv", language="ur")
```

---

## Phase 3: Model Training (Week 3-5)

### 3.1 Training Script

```python
# ml/train.py
import torch
from torch.utils.data import DataLoader, Dataset
from transformers import AutoTokenizer, AutoModelForSequenceClassification, AdamW
from transformers import get_linear_schedule_with_warmup
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import numpy as np
import json
from pathlib import Path

class FakeNewsDataset(Dataset):
    def __init__(self, csv_path: str, tokenizer, max_length=512, language="en"):
        self.data = pd.read_csv(csv_path)
        self.tokenizer = tokenizer
        self.max_length = max_length
        self.language = language
    
    def __len__(self):
        return len(self.data)
    
    def __getitem__(self, idx):
        row = self.data.iloc[idx]
        text = row["text"]
        label = int(row["label"])
        
        encoding = self.tokenizer(
            text,
            max_length=self.max_length,
            padding="max_length",
            truncation=True,
            return_tensors="pt"
        )
        
        return {
            "input_ids": encoding["input_ids"].squeeze(),
            "attention_mask": encoding["attention_mask"].squeeze(),
            "labels": torch.tensor(label, dtype=torch.long)
        }

class FakeNewsTrainer:
    def __init__(self, model_name="facebook/xlm-roberta-base", device="cuda"):
        self.device = device if torch.cuda.is_available() else "cpu"
        self.model_name = model_name
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSequenceClassification.from_pretrained(
            model_name, num_labels=2
        ).to(self.device)
        
        print(f"Model loaded. Device: {self.device}")
        print(f"Total parameters: {sum(p.numel() for p in self.model.parameters()):,}")
    
    def train_epoch(self, train_loader, optimizer, scheduler):
        self.model.train()
        total_loss = 0
        
        for batch_idx, batch in enumerate(train_loader):
            input_ids = batch["input_ids"].to(self.device)
            attention_mask = batch["attention_mask"].to(self.device)
            labels = batch["labels"].to(self.device)
            
            optimizer.zero_grad()
            
            outputs = self.model(
                input_ids=input_ids,
                attention_mask=attention_mask,
                labels=labels
            )
            
            loss = outputs.loss
            loss.backward()
            torch.nn.utils.clip_grad_norm_(self.model.parameters(), 1.0)
            
            optimizer.step()
            scheduler.step()
            
            total_loss += loss.item()
            
            if (batch_idx + 1) % 100 == 0:
                print(f"Batch {batch_idx+1}/{len(train_loader)}, Loss: {loss.item():.4f}")
        
        return total_loss / len(train_loader)
    
    def evaluate(self, val_loader):
        self.model.eval()
        predictions = []
        true_labels = []
        
        with torch.no_grad():
            for batch in val_loader:
                input_ids = batch["input_ids"].to(self.device)
                attention_mask = batch["attention_mask"].to(self.device)
                labels = batch["labels"].to(self.device)
                
                outputs = self.model(
                    input_ids=input_ids,
                    attention_mask=attention_mask
                )
                
                logits = outputs.logits
                preds = torch.argmax(logits, dim=1).cpu().numpy()
                predictions.extend(preds)
                true_labels.extend(labels.cpu().numpy())
        
        # Compute metrics
        metrics = {
            "accuracy": accuracy_score(true_labels, predictions),
            "precision": precision_score(true_labels, predictions),
            "recall": recall_score(true_labels, predictions),
            "f1": f1_score(true_labels, predictions)
        }
        
        return metrics, predictions, true_labels
    
    def train(self, train_path: str, val_path: str, language="en", 
              epochs=3, batch_size=16, lr=2e-5, save_dir="ml/models"):
        """
        Train the model
        
        Args:
            train_path: Path to training CSV
            val_path: Path to validation CSV
            language: "en" or "ur"
            epochs: Number of training epochs
            batch_size: Batch size
            lr: Learning rate
            save_dir: Directory to save checkpoints
        """
        
        # Create datasets
        train_dataset = FakeNewsDataset(train_path, self.tokenizer, language=language)
        val_dataset = FakeNewsDataset(val_path, self.tokenizer, language=language)
        
        train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
        val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False)
        
        print(f"\nTraining on {language.upper()}")
        print(f"Train samples: {len(train_dataset)}")
        print(f"Val samples: {len(val_dataset)}")
        print(f"Epochs: {epochs}, Batch size: {batch_size}, LR: {lr}\n")
        
        # Optimizer and scheduler
        optimizer = AdamW(self.model.parameters(), lr=lr)
        total_steps = len(train_loader) * epochs
        warmup_steps = int(total_steps * 0.1)
        
        scheduler = get_linear_schedule_with_warmup(
            optimizer,
            num_warmup_steps=warmup_steps,
            num_training_steps=total_steps
        )
        
        best_f1 = 0
        patience = 2
        patience_counter = 0
        
        history = {"train_loss": [], "val_metrics": []}
        
        for epoch in range(epochs):
            print(f"\nEpoch {epoch+1}/{epochs}")
            print("-" * 40)
            
            # Train
            train_loss = self.train_epoch(train_loader, optimizer, scheduler)
            history["train_loss"].append(train_loss)
            print(f"Train loss: {train_loss:.4f}")
            
            # Validate
            val_metrics, _, _ = self.evaluate(val_loader)
            history["val_metrics"].append(val_metrics)
            
            print(f"Val accuracy: {val_metrics['accuracy']:.4f}")
            print(f"Val F1: {val_metrics['f1']:.4f}")
            
            # Save best model
            if val_metrics["f1"] > best_f1:
                best_f1 = val_metrics["f1"]
                patience_counter = 0
                
                Path(save_dir).mkdir(parents=True, exist_ok=True)
                model_path = f"{save_dir}/{language}_best.pt"
                
                torch.save(self.model.state_dict(), model_path)
                print(f"✓ Saved best model: {model_path}")
            else:
                patience_counter += 1
                if patience_counter >= patience:
                    print(f"Early stopping (no improvement for {patience} epochs)")
                    break
        
        # Save training history
        history_path = f"{save_dir}/{language}_history.json"
        with open(history_path, "w") as f:
            json.dump(history, f, indent=2)
        
        print(f"\n✓ Training complete. Best F1: {best_f1:.4f}")
        
        return history

if __name__ == "__main__":
    trainer = FakeNewsTrainer(device="cuda")
    
    # Train English model
    history_en = trainer.train(
        train_path="ml/data/english_splits/train.csv",
        val_path="ml/data/english_splits/val.csv",
        language="en",
        epochs=3,
        batch_size=16,
        lr=2e-5
    )
    
    # Load English checkpoint and train Urdu (transfer learning)
    print("\n" + "="*60)
    print("Transfer learning: Fine-tuning on Urdu")
    print("="*60)
    
    trainer.model.load_state_dict(torch.load("ml/models/en_best.pt"))
    
    history_ur = trainer.train(
        train_path="ml/data/urdu_splits/train.csv",
        val_path="ml/data/urdu_splits/val.csv",
        language="ur",
        epochs=5,
        batch_size=16,
        lr=2e-5
    )
```

### 3.2 Evaluation Script

```python
# ml/evaluate.py
import torch
import pandas as pd
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns

def evaluate_model(model_path: str, test_csv: str, language: str, model_name="facebook/xlm-roberta-base"):
    """Comprehensive evaluation on test set"""
    
    device = "cuda" if torch.cuda.is_available() else "cpu"
    
    # Load model and tokenizer
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)
    model.load_state_dict(torch.load(model_path, map_location=device))
    model = model.to(device)
    model.eval()
    
    # Load test data
    test_df = pd.read_csv(test_csv)
    
    predictions = []
    confidences = []
    true_labels = test_df["label"].tolist()
    
    # Inference
    with torch.no_grad():
        for idx, row in test_df.iterrows():
            text = row["text"]
            
            inputs = tokenizer(text, truncation=True, padding=True, return_tensors="pt")
            inputs = {k: v.to(device) for k, v in inputs.items()}
            
            outputs = model(**inputs)
            logits = outputs.logits
            
            # Get prediction and confidence
            probs = torch.softmax(logits, dim=1)[0].cpu().numpy()
            pred = probs.argmax()
            conf = probs.max()
            
            predictions.append(pred)
            confidences.append(conf)
    
    # Metrics
    cm = confusion_matrix(true_labels, predictions)
    report = classification_report(true_labels, predictions, target_names=["Real", "Fake"])
    
    print(f"\n{'='*60}")
    print(f"Evaluation on {language.upper()} test set ({len(test_df)} samples)")
    print(f"{'='*60}\n")
    
    print(report)
    
    # Confusion matrix
    print("Confusion Matrix:")
    print(f"                Predicted Real  Predicted Fake")
    print(f"Actual Real:           {cm[0,0]}              {cm[0,1]}")
    print(f"Actual Fake:           {cm[1,0]}              {cm[1,1]}")
    
    # Visualization
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=['Real', 'Fake'], yticklabels=['Real', 'Fake'])
    plt.title(f"Confusion Matrix - {language.upper()}")
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    plt.tight_layout()
    plt.savefig(f"ml/results/confusion_matrix_{language}.png", dpi=300)
    print(f"\nConfusion matrix saved to ml/results/confusion_matrix_{language}.png")
    
    # Confidence distribution
    plt.figure(figsize=(10, 4))
    plt.hist(confidences, bins=30, alpha=0.7, edgecolor='black')
    plt.xlabel('Prediction Confidence')
    plt.ylabel('Frequency')
    plt.title(f'Confidence Distribution - {language.upper()}')
    plt.axvline(x=0.7, color='r', linestyle='--', label='Threshold (0.7)')
    plt.legend()
    plt.tight_layout()
    plt.savefig(f"ml/results/confidence_dist_{language}.png", dpi=300)
    print(f"Confidence distribution saved to ml/results/confidence_dist_{language}.png")

if __name__ == "__main__":
    import os
    os.makedirs("ml/results", exist_ok=True)
    
    evaluate_model(
        model_path="ml/models/en_best.pt",
        test_csv="ml/data/english_splits/test.csv",
        language="en"
    )
    
    evaluate_model(
        model_path="ml/models/ur_best.pt",
        test_csv="ml/data/urdu_splits/test.csv",
        language="ur"
    )
```

---

## Phase 4: Explainability Integration (Week 6)

### 4.1 SHAP Explainability

```python
# ml/explainability.py
import shap
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import numpy as np

class ModelExplainer:
    def __init__(self, model_path: str, model_name="facebook/xlm-roberta-base", device="cuda"):
        self.device = device if torch.cuda.is_available() else "cpu"
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        
        self.model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)
        self.model.load_state_dict(torch.load(model_path, map_location=self.device))
        self.model = self.model.to(self.device)
        self.model.eval()
    
    def predict_proba(self, texts):
        """Get prediction probabilities for batch of texts"""
        batch_size = len(texts) if isinstance(texts, list) else 1
        
        inputs = self.tokenizer(
            texts,
            padding=True,
            truncation=True,
            return_tensors="pt"
        ).to(self.device)
        
        with torch.no_grad():
            outputs = self.model(**inputs)
            logits = outputs.logits
            probs = torch.softmax(logits, dim=1)
        
        return probs.cpu().numpy()
    
    def explain_prediction(self, text: str, num_samples=100):
        """Generate SHAP explanation for a single text"""
        
        # Tokenize
        tokens = self.tokenizer.tokenize(text)
        
        # Create SHAP explainer using KernelExplainer (model-agnostic)
        # Baseline: mask tokens
        def predict_fn(token_lists):
            """Predict probability for masked texts"""
            texts = []
            for token_list in token_lists:
                # Reconstruct text from tokens (binary mask)
                masked_tokens = [t if keep else "[MASK]" for t, keep in zip(tokens, token_list)]
                reconstructed = self.tokenizer.convert_tokens_to_string(masked_tokens)
                texts.append(reconstructed)
            
            probs = self.predict_proba(texts)
            return probs[:, 1]  # Probability of "Fake" class
        
        # Create explainer with masking baseline
        explainer = shap.KernelExplainer(
            predict_fn,
            shap.sample.masker(np.zeros(len(tokens)), max_samples=num_samples)
        )
        
        # Get SHAP values
        binary_mask = np.ones(len(tokens))
        shap_values = explainer.shap_values(binary_mask)
        
        # Sort tokens by importance
        token_importance = list(zip(tokens, shap_values))
        token_importance.sort(key=lambda x: abs(x[1]), reverse=True)
        
        return {
            "tokens": tokens,
            "shap_values": shap_values.tolist(),
            "top_supporting": [
                {"token": t, "importance": float(v)} 
                for t, v in token_importance[:5] if v > 0
            ],
            "top_opposing": [
                {"token": t, "importance": float(abs(v))} 
                for t, v in token_importance[:5] if v < 0
            ]
        }

# Example usage
if __name__ == "__main__":
    explainer = ModelExplainer(model_path="ml/models/en_best.pt")
    
    sample_text = "Breaking news: Aliens land in downtown NYC without any evidence"
    
    explanation = explainer.explain_prediction(sample_text)
    
    print(f"Text: {sample_text}\n")
    print("Top supporting (Fake):")
    for item in explanation["top_supporting"]:
        print(f"  {item['token']}: {item['importance']:.3f}")
    
    print("\nTop opposing (Real):")
    for item in explanation["top_opposing"]:
        print(f"  {item['token']}: {item['importance']:.3f}")
```

---

## Phase 5: Backend API (Week 7)

### 5.1 FastAPI Application

```python
# backend/main.py
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import os
from dotenv import load_dotenv

from routes import predict, history, admin

load_dotenv()

app = FastAPI(
    title="TruthLens AI API",
    description="Multilingual Fake News Detection API",
    version="1.0.0"
)

# CORS configuration
origins = os.getenv("API_CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(predict.router, prefix="/api/v1", tags=["Predictions"])
app.include_router(history.router, prefix="/api/v1", tags=["History"])
app.include_router(admin.router, prefix="/api/v1/admin", tags=["Admin"])

@app.get("/")
async def root():
    return {"message": "TruthLens AI - Fake News Detection API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host=os.getenv("API_HOST", "0.0.0.0"),
        port=int(os.getenv("API_PORT", 8000))
    )
```

### 5.2 Prediction Endpoint

```python
# backend/routes/predict.py
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field
from typing import Optional
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import fasttext
import time
from datetime import datetime
import json

from models.database import insert_scan, get_db
from ml.explainability import ModelExplainer

router = APIRouter()

# Load models on startup
device = "cuda" if torch.cuda.is_available() else "cpu"
tokenizer = AutoTokenizer.from_pretrained("facebook/xlm-roberta-base")
model = AutoModelForSequenceClassification.from_pretrained("facebook/xlm-roberta-base", num_labels=2)

# This should be loaded from saved checkpoint
# model.load_state_dict(torch.load("ml/models/multilingual_best.pt", map_location=device))

model = model.to(device)
model.eval()

# Language detection
fasttext.FastText.evals()  # Download evals
lang_detector = fasttext.load_model("ml/models/lid.176.ftz")

explainer = ModelExplainer(model_path="ml/models/multilingual_best.pt", device=device)

class PredictRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=10000)
    language: Optional[str] = Field(default="auto", regex="^(en|ur|auto)$")

class ExplanationItem(BaseModel):
    token: str
    importance: float
    direction: str

class PredictResponse(BaseModel):
    prediction: str  # "REAL" or "FAKE"
    confidence: float = Field(..., ge=0, le=1)
    language_detected: str
    explanation: dict
    processing_time_ms: float

@router.post("/predict", response_model=PredictResponse)
async def predict_fake_news(request: PredictRequest, background_tasks: BackgroundTasks):
    """
    Predict whether news is real or fake
    
    Example request:
    {
        "text": "Breaking news: New cure for cancer discovered in Pakistan",
        "language": "auto"
    }
    """
    
    start_time = time.time()
    
    try:
        # Language detection
        if request.language == "auto":
            lang_predictions = lang_detector.predict(request.text.replace("\n", " "))
            lang_code = lang_predictions[0][0].split("__")[-1]
            if lang_code not in ["en", "ur"]:
                lang_code = "en"  # Default to English
        else:
            lang_code = request.language
        
        # Validate text length
        tokens = tokenizer.tokenize(request.text)
        if len(tokens) > 512:
            # Truncate warning but process anyway
            pass
        
        # Get prediction
        inputs = tokenizer(
            request.text,
            truncation=True,
            padding=True,
            max_length=512,
            return_tensors="pt"
        ).to(device)
        
        with torch.no_grad():
            outputs = model(**inputs)
            logits = outputs.logits
            probs = torch.softmax(logits, dim=1)[0].cpu().numpy()
        
        pred_idx = int(probs.argmax())
        confidence = float(probs[pred_idx])
        
        # Calibrate confidence if needed
        # (in production, use calibrated model)
        prediction = "FAKE" if pred_idx == 1 else "REAL"
        
        # Get explanation
        explanation = explainer.explain_prediction(request.text)
        
        processing_time = (time.time() - start_time) * 1000
        
        response = PredictResponse(
            prediction=prediction,
            confidence=confidence,
            language_detected=lang_code,
            explanation={
                "top_supporting": explanation["top_supporting"][:3],
                "top_opposing": explanation["top_opposing"][:3],
            },
            processing_time_ms=processing_time
        )
        
        # Store in DB (async)
        background_tasks.add_task(
            insert_scan,
            user_id="anonymous",
            text=request.text[:500],  # Store only first 500 chars
            language=lang_code,
            prediction=prediction,
            confidence=confidence
        )
        
        return response
    
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Prediction failed: " + str(e))

@router.get("/languages")
async def supported_languages():
    """List supported languages"""
    return {
        "languages": [
            {"code": "en", "name": "English"},
            {"code": "ur", "name": "Urdu"}
        ]
    }
```

---

## Phase 6: Frontend Development (Week 8)

### 6.1 React Component Structure

```typescript
// frontend/src/components/PredictionForm.tsx
import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';

interface Explanation {
  top_supporting: Array<{ token: string; importance: number }>;
  top_opposing: Array<{ token: string; importance: number }>;
}

interface PredictionResult {
  prediction: string;
  confidence: number;
  language_detected: string;
  explanation: Explanation;
  processing_time_ms: number;
}

export const PredictionForm: React.FC = () => {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('auto');
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { callApi } = useApi();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    
    try {
      const response = await callApi('/predict', {
        method: 'POST',
        body: JSON.stringify({
          text,
          language
        })
      });
      
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-indigo-900 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">TruthLens AI</h1>
          <p className="text-indigo-200">Detect fake news in English and Urdu</p>
        </div>
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-xl p-6 mb-6">
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">
              News Article or Claim
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your news here..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-vertical"
              rows={6}
              minLength={10}
            />
            <p className="text-sm text-gray-500 mt-1">
              {text.length} characters ({Math.ceil(text.split(/\s+/).length)} words)
            </p>
          </div>
          
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="auto">Auto-detect</option>
              <option value="en">English</option>
              <option value="ur">اردو</option>
            </select>
          </div>
          
          <button
            type="submit"
            disabled={loading || text.length < 10}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition"
          >
            {loading ? 'Analyzing...' : 'Check Authenticity'}
          </button>
        </form>
        
        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        
        {/* Results */}
        {result && (
          <div className="bg-white rounded-lg shadow-xl p-6">
            <div className={`border-4 rounded-lg p-4 mb-6 ${
              result.prediction === 'REAL' 
                ? 'border-green-500 bg-green-50' 
                : 'border-red-500 bg-red-50'
            }`}>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-600 font-semibold">Prediction</p>
                  <p className={`text-3xl font-bold ${
                    result.prediction === 'REAL' 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {result.prediction}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-600 font-semibold">Confidence</p>
                  <p className="text-3xl font-bold text-indigo-600">
                    {(result.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
            
            {/* Explanation */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Why this prediction?</h3>
              
              {result.explanation.top_supporting.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-red-600 mb-2">
                    Phrases suggesting FAKE:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.explanation.top_supporting.map((item, idx) => (
                      <span
                        key={idx}
                        className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm"
                      >
                        "{item.token}" ({(item.importance * 100).toFixed(0)}%)
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {result.explanation.top_opposing.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-green-600 mb-2">
                    Phrases suggesting REAL:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.explanation.top_opposing.map((item, idx) => (
                      <span
                        key={idx}
                        className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                      >
                        "{item.token}" ({(item.importance * 100).toFixed(0)}%)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Metadata */}
            <div className="bg-gray-50 rounded p-3 text-xs text-gray-600">
              <p>🌐 Detected language: <strong>{result.language_detected}</strong></p>
              <p>⏱️ Processing time: <strong>{result.processing_time_ms.toFixed(0)}ms</strong></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
```

---

## Testing Checklist

### Unit Tests

```python
# tests/test_preprocessing.py
import pytest
from ml.preprocess import TextPreprocessor

class TestTextPreprocessor:
    
    def test_urdu_normalization(self):
        text = "یہ ایک ٹیسٹ ہے"
        preprocessor = TextPreprocessor()
        result = preprocessor.normalize_urdu(text)
        assert isinstance(result, str)
        assert len(result) > 0
    
    def test_english_normalization(self):
        text = "This is a test with https://example.com"
        preprocessor = TextPreprocessor()
        result = preprocessor.normalize_english(text)
        assert "example.com" not in result
        assert "test" in result.lower()
    
    def test_language_detection(self):
        urdu_text = "یہ اردو ہے"
        english_text = "This is English"
        
        preprocessor = TextPreprocessor()
        assert preprocessor.detect_language(urdu_text) == "ur"
        assert preprocessor.detect_language(english_text) == "en"
```

### Integration Tests

```python
# tests/test_api.py
import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_predict_endpoint():
    response = client.post(
        "/api/v1/predict",
        json={
            "text": "Breaking news without credible sources or evidence of any fact",
            "language": "auto"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "prediction" in data
    assert data["prediction"] in ["REAL", "FAKE"]
    assert 0 <= data["confidence"] <= 1

def test_invalid_request():
    response = client.post(
        "/api/v1/predict",
        json={"text": "too short"}  # Less than 10 characters
    )
    assert response.status_code == 422  # Validation error
```

---

## Debugging Common Issues

### Issue 1: Out-of-Memory During Training

```python
# Solution: Reduce batch size, use gradient accumulation
gradient_accumulation_steps = 2
batch_size = 8

for step, batch in enumerate(train_loader):
    outputs = model(**batch)
    loss = outputs.loss / gradient_accumulation_steps
    loss.backward()
    
    if (step + 1) % gradient_accumulation_steps == 0:
        optimizer.step()
        scheduler.step()
        optimizer.zero_grad()
```

### Issue 2: Urdu Text Not Displaying

```python
# Solution: Ensure UTF-8 encoding throughout
import sys
import io

# Set stdout to UTF-8
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# In FastAPI response
from fastapi.responses import JSONResponse

return JSONResponse(
    content={"message": "پیغام"},
    headers={"Content-Type": "application/json; charset=utf-8"}
)
```

### Issue 3: SHAP Computation Too Slow

```python
# Solution: Use approximate SHAP with fewer samples
explainer = shap.KernelExplainer(
    predict_fn,
    shap.sample.masker(background_data, max_samples=50)  # Reduce from 100
)

# Or use TreeExplainer if available
# explainer = shap.TreeExplainer(model)
```

---

## Deployment Checklist

- [ ] Model checkpoint saved and tested
- [ ] API deployed to Render/Railway (test URL accessible)
- [ ] Frontend deployed to Vercel (test URL accessible)
- [ ] Database backup created (MongoDB)
- [ ] Environment variables configured (no hardcoded secrets)
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] SSL/HTTPS working
- [ ] Logs accessible
- [ ] Performance monitoring enabled

---

## Week-by-Week Progress Tracker

| Week | Task | Status | Notes |
|------|------|--------|-------|
| 1 | Data collection | ⏳ | Verify FakUR access |
| 2 | Preprocessing | ⏳ | Test Urdu tokenization |
| 3 | Model setup | ⏳ | Test on toy data first |
| 4 | English training | ⏳ | Target F1 ≥ 0.75 |
| 5 | Urdu transfer learning | ⏳ | Freeze early layers |
| 6 | SHAP integration | ⏳ | Profile latency |
| 7 | Backend API | ⏳ | Test all endpoints |
| 8 | Frontend dev | ⏳ | Ensure Urdu renders |
| 9 | Integration + testing | ⏳ | Load testing |
| 10 | Deployment + docs | ⏳ | Record demo |

---

**Ready to start? Begin with Week 1 checklist.**
