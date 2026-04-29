import torch
import pandas as pd
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
import os

def evaluate_model(model_path, test_csv, language, model_name="FacebookAI/xlm-roberta-base"):
    """Comprehensive evaluation on test set"""
    
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Evaluating {language} model using {device}...")
    
    # Load model and tokenizer
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)
    
    if not os.path.exists(model_path):
        print(f"Error: Model path {model_path} does not exist.")
        return
        
    model.load_state_dict(torch.load(model_path, map_location=device))
    model = model.to(device)
    model.eval()
    
    # Load test data
    test_df = pd.read_csv(test_csv)
    
    predictions = []
    confidences = []
    true_labels = test_df["label"].tolist()
    
    # Inference
    print(f"Running inference on {len(test_df)} samples...")
    with torch.no_grad():
        for idx, row in test_df.iterrows():
            text = str(row["text"])
            
            inputs = tokenizer(text, truncation=True, padding=True, max_length=512, return_tensors="pt")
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
    print(f"Evaluation Results: {language.upper()}")
    print(f"{'='*60}\n")
    print(report)
    
    # Save results
    results_dir = "ml/results"
    os.makedirs(results_dir, exist_ok=True)
    
    # Confusion matrix plot
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=['Real', 'Fake'], yticklabels=['Real', 'Fake'])
    plt.title(f"Confusion Matrix - {language.upper()}")
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    plt.tight_layout()
    plt.savefig(f"{results_dir}/confusion_matrix_{language}.png", dpi=300)
    
    print(f"Confusion matrix saved to {results_dir}/confusion_matrix_{language}.png")
    
    # Confidence distribution
    plt.figure(figsize=(10, 4))
    plt.hist(confidences, bins=30, alpha=0.7, edgecolor='black')
    plt.xlabel('Prediction Confidence')
    plt.ylabel('Frequency')
    plt.title(f'Confidence Distribution - {language.upper()}')
    plt.axvline(x=0.7, color='r', linestyle='--', label='Threshold (0.7)')
    plt.legend()
    plt.tight_layout()
    plt.savefig(f"{results_dir}/confidence_dist_{language}.png", dpi=300)
    
    print(f"Confidence distribution saved to {results_dir}/confidence_dist_{language}.png")

if __name__ == "__main__":
    # English
    evaluate_model(
        model_path="ml/models/en_best.pt",
        test_csv="ml/data/en_splits/test.csv",
        language="en"
    )
    
    # Urdu
    evaluate_model(
        model_path="ml/models/ur_best.pt",
        test_csv="ml/data/ur_splits/test.csv",
        language="ur"
    )
