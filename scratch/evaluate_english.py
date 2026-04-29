import torch
import pandas as pd
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sklearn.metrics import classification_report, accuracy_score
import os

def evaluate_english():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Evaluating English model on {device}...")
    
    model_path = "ml/models/en_best.pt"
    test_csv = "ml/data/en_splits/test.csv"
    model_name = "FacebookAI/xlm-roberta-base"
    
    if not os.path.exists(model_path):
        print(f"Error: {model_path} not found.")
        return

    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)
    model.load_state_dict(torch.load(model_path, map_location=device))
    model = model.to(device)
    model.eval()
    
    test_df = pd.read_csv(test_csv).head(100) # Only 100 for speed
    
    predictions = []
    true_labels = test_df["label"].tolist()
    
    print(f"Processing {len(test_df)} samples...")
    with torch.no_grad():
        for i, row in test_df.iterrows():
            text = str(row["text"])
            inputs = tokenizer(text, truncation=True, padding=True, max_length=512, return_tensors="pt")
            inputs = {k: v.to(device) for k, v in inputs.items()}
            outputs = model(**inputs)
            pred = outputs.logits.argmax(dim=1).item()
            predictions.append(pred)
    
    print("\nENGLISH EVALUATION RESULTS (100 samples):")
    print("="*30)
    print(classification_report(true_labels, predictions, target_names=["Real", "Fake"]))

if __name__ == "__main__":
    evaluate_english()
