import torch
from torch.utils.data import DataLoader, Dataset
from transformers import AutoTokenizer, AutoModelForSequenceClassification, get_linear_schedule_with_warmup
from torch.optim import AdamW
import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import numpy as np
import json
import os
from pathlib import Path
from tqdm import tqdm

class FakeNewsDataset(Dataset):
    def __init__(self, csv_path: str, tokenizer, max_length=512, limit=None):
        if not os.path.exists(csv_path):
            raise FileNotFoundError(f"Dataset not found at {csv_path}")
        self.data = pd.read_csv(csv_path)
        if limit:
            self.data = self.data.sample(min(limit, len(self.data)), random_state=42).reset_index(drop=True)
        self.tokenizer = tokenizer
        self.max_length = max_length
    
    def __len__(self):
        return len(self.data)
    
    def __getitem__(self, idx):
        row = self.data.iloc[idx]
        text = str(row["text"])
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
    def __init__(self, model_name="FacebookAI/xlm-roberta-base", device=None):
        if device is None:
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
        else:
            self.device = device
            
        self.model_name = model_name
        print(f"Initializing tokenizer: {model_name}")
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        
        print(f"Loading pre-trained model: {model_name}")
        self.model = AutoModelForSequenceClassification.from_pretrained(
            model_name, num_labels=2
        ).to(self.device)
        
        print(f"Model loaded on {self.device}")
        print(f"Total parameters: {sum(p.numel() for p in self.model.parameters()):,}")
    
    def train_epoch(self, train_loader, optimizer, scheduler):
        self.model.train()
        total_loss = 0
        
        progress_bar = tqdm(train_loader, desc="Training")
        for batch in progress_bar:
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
            progress_bar.set_postfix({"loss": loss.item()})
        
        return total_loss / len(train_loader)
    
    def evaluate(self, val_loader):
        self.model.eval()
        predictions = []
        true_labels = []
        total_loss = 0
        
        with torch.no_grad():
            for batch in tqdm(val_loader, desc="Evaluating"):
                input_ids = batch["input_ids"].to(self.device)
                attention_mask = batch["attention_mask"].to(self.device)
                labels = batch["labels"].to(self.device)
                
                outputs = self.model(
                    input_ids=input_ids,
                    attention_mask=attention_mask,
                    labels=labels
                )
                
                total_loss += outputs.loss.item()
                logits = outputs.logits
                preds = torch.argmax(logits, dim=1).cpu().numpy()
                
                predictions.extend(preds)
                true_labels.extend(labels.cpu().numpy())
        
        metrics = {
            "loss": total_loss / len(val_loader),
            "accuracy": accuracy_score(true_labels, predictions),
            "precision": precision_score(true_labels, predictions, zero_division=0),
            "recall": recall_score(true_labels, predictions, zero_division=0),
            "f1": f1_score(true_labels, predictions, zero_division=0),
            "f1_macro": f1_score(true_labels, predictions, average="macro", zero_division=0)
        }
        
        return metrics, predictions
    
    def train(self, train_path, val_path, language, epochs=3, batch_size=4, lr=2e-5, save_dir="ml/models", limit=None, patience=3):
        os.makedirs(save_dir, exist_ok=True)
        
        try:
            train_dataset = FakeNewsDataset(train_path, self.tokenizer, limit=limit)
            val_dataset = FakeNewsDataset(val_path, self.tokenizer)
            
            train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
            val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False)
            
            optimizer = AdamW(self.model.parameters(), lr=lr)
            total_steps = len(train_loader) * epochs
            scheduler = get_linear_schedule_with_warmup(
                optimizer, num_warmup_steps=int(total_steps * 0.1), num_training_steps=total_steps
            )
            
            best_f1 = 0
            no_improvement_epochs = 0
            history = {"train_loss": [], "val_metrics": []}
            
            print(f"\nStarting training for {language}...")
            for epoch in range(epochs):
                print(f"\nEpoch {epoch+1}/{epochs}")
                
                avg_train_loss = self.train_epoch(train_loader, optimizer, scheduler)
                val_metrics, _ = self.evaluate(val_loader)
                current_f1 = val_metrics["f1_macro"]
                
                history["train_loss"].append(avg_train_loss)
                history["val_metrics"].append(val_metrics)
                
                print(f"Train Loss: {avg_train_loss:.4f}", flush=True)
                print(f"Val Accuracy: {val_metrics['accuracy']:.4f} | Macro F1: {current_f1:.4f}", flush=True)
                
                import gc
                gc.collect()
                
                if current_f1 > best_f1:
                    best_f1 = current_f1
                    no_improvement_epochs = 0
                    model_path = os.path.join(save_dir, f"{language}_best.pt")
                    print(f"INFO: Attempting to save best model to {model_path}...")
                    try:
                        torch.save(self.model.state_dict(), model_path)
                        print(f"SUCCESS: Saved new best model (F1: {best_f1:.4f}) to {model_path}")
                    except Exception as save_error:
                        print(f"ERROR: Failed to save model: {save_error}")
                else:
                    no_improvement_epochs += 1
                    if no_improvement_epochs >= patience:
                        print(f"Early stopping triggered after {epoch+1} epochs.")
                        break
            
            with open(os.path.join(save_dir, f"{language}_history.json"), "w") as f:
                json.dump(history, f, indent=4)
                
            return best_f1
        except Exception as e:
            print(f"ERROR: CRITICAL ERROR during training for {language}: {str(e)}")
            import traceback
            traceback.print_exc()
            raise e

if __name__ == "__main__":
    trainer = FakeNewsTrainer(model_name="FacebookAI/xlm-roberta-base")
    
    # 1. Train on English (LIAR) - Sanity Check Limit
    # print("\n" + "="*50)
    # print("STEP 1: Training on English Dataset (Sanity Check)")
    # print("="*50)
    # trainer.train(
    #     train_path="ml/data/en_splits/train.csv",
    #     val_path="ml/data/en_splits/val.csv",
    #     language="en",
    #     epochs=1, 
    #     batch_size=2,
    #     limit=100 # Minimal sanity check
    # )
    
    # 2. Fine-tune on Urdu (Transfer Learning) - Sanity Check Limit
    print("\n" + "="*50)
    print("STEP 2: Fine-tuning on Urdu Dataset (Sanity Check)")
    print("="*50)
    
    # Load the best English model weights first
    en_model_path = "ml/models/en_best.pt"
    if os.path.exists(en_model_path):
        print(f"Loading weights from {en_model_path} for transfer learning...")
        trainer.model.load_state_dict(torch.load(en_model_path))
    
    try:
        trainer.train(
            train_path="ml/data/ur_splits/train.csv",
            val_path="ml/data/ur_splits/val.csv",
            language="ur",
            epochs=1, 
            batch_size=2,
            lr=5e-6,
            limit=50, # Reduced limit for stability
            patience=2
        )
    except Exception as e:
        print(f"Caught critical error: {e}")
