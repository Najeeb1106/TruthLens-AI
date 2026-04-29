import sys
import os
import torch
sys.path.append(os.getcwd())
from ml.train import FakeNewsTrainer, FakeNewsDataset
from torch.utils.data import DataLoader
import os

def sanity_check():
    print("Starting sanity check for training script...")
    trainer = FakeNewsTrainer()
    
    # Use the Urdu test split for a quick check as it's small
    dataset_path = "ml/data/ur_splits/test.csv"
    if not os.path.exists(dataset_path):
        print(f"Error: {dataset_path} not found.")
        return
        
    dataset = FakeNewsDataset(dataset_path, trainer.tokenizer)
    loader = DataLoader(dataset, batch_size=2, shuffle=True)
    
    # Run 2 steps of training
    print("Testing training step...")
    from torch.optim import AdamW
    from transformers import get_linear_schedule_with_warmup
    
    optimizer = AdamW(trainer.model.parameters(), lr=1e-5)
    scheduler = get_linear_schedule_with_warmup(optimizer, 1, 10)
    
    trainer.model.train()
    batch = next(iter(loader))
    input_ids = batch["input_ids"].to(trainer.device)
    attention_mask = batch["attention_mask"].to(trainer.device)
    labels = batch["labels"].to(trainer.device)
    
    outputs = trainer.model(input_ids=input_ids, attention_mask=attention_mask, labels=labels)
    loss = outputs.loss
    loss.backward()
    optimizer.step()
    print(f"Training step successful. Loss: {loss.item():.4f}")
    
    # Test evaluation
    print("Testing evaluation step...")
    metrics = trainer.evaluate(loader)
    print(f"Evaluation metrics: {metrics}")
    
    print("\nSanity check PASSED!")

if __name__ == "__main__":
    sanity_check()
