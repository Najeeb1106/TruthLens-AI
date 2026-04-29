import torch
import pandas as pd
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sklearn.metrics import classification_report, accuracy_score
import os
import sys

def evaluate_urdu():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Evaluating Urdu model on {device}...")
    
    model_path = "ml/models/ur_best.pt"
    test_csv = "ml/data/ur_splits/test.csv"
    model_name = "FacebookAI/xlm-roberta-base"
    
    if not os.path.exists(model_path):
        print(f"Error: {model_path} not found.")
        return

    print(f"Loading tokenizer: {model_name}")
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    print("Tokenizer loaded.")
    
    print(f"Loading base model: {model_name}")
    model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)
    print("Base model loaded.")
    
    print(f"Loading state dict from {model_path}")
    state_dict = torch.load(model_path, map_location=device)
    print("State dict loaded.")
    
    model.load_state_dict(state_dict)
    print("State dict applied.")
    
    model = model.to(device)
    model.eval()
    
    test_df = pd.read_csv(test_csv)
    # Limit to 50 samples for speed if needed, but 120 is okay
    # test_df = test_df.head(50)
    
    predictions = []
    true_labels = test_df["label"].tolist()
    
    print(f"Processing {len(test_df)} samples...")
    with torch.no_grad():
        for i, row in test_df.iterrows():
            if i % 10 == 0:
                print(f"Progress: {i}/{len(test_df)}")
            text = str(row["text"])
            inputs = tokenizer(text, truncation=True, padding=True, max_length=512, return_tensors="pt")
            inputs = {k: v.to(device) for k, v in inputs.items()}
            outputs = model(**inputs)
            pred = outputs.logits.argmax(dim=1).item()
            predictions.append(pred)
    
    print("\nURDU EVALUATION RESULTS:")
    print("="*30)
    print(classification_report(true_labels, predictions, target_names=["Real", "Fake"]))
    print(f"Overall Accuracy: {accuracy_score(true_labels, predictions):.4f}")

if __name__ == "__main__":
    evaluate_urdu()
