import unicodedata
import re
import pandas as pd
from sklearn.model_selection import train_test_split
import os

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
    
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} does not exist.")
        return
        
    preprocessor = TextPreprocessor()
    normalize_fn = preprocessor.normalize_urdu if language == "ur" else preprocessor.normalize_english
    
    # Load data
    df = pd.read_csv(csv_path)
    
    # Expected columns: "text" and "label" (0=real, 1=fake)
    required_cols = ["text", "label"]
    if not all(col in df.columns for col in required_cols):
        print(f"Warning: Expected columns {required_cols}, found {df.columns.tolist()}")
        # Try to auto-detect text column
        text_col = next((c for c in df.columns if c in ["text", "content", "article", "claim", "statement"]), None)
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
    
    # Optional: Balance dataset (Undersample majority class)
    print(f"\nClass distribution (original):")
    counts = df["label"].value_counts()
    print(counts)
    
    if len(counts) > 1:
        min_size = counts.min()
        df_list = []
        for label in counts.index:
            df_list.append(df[df["label"] == label].sample(min_size, random_state=42))
        df = pd.concat(df_list).sample(frac=1, random_state=42).reset_index(drop=True)
        print(f"Balanced classes to {min_size} samples each.")
    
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
    
    try:
        q95 = df['text'].str.split().str.len().quantile(0.95)
        print(f"  95th percentile: {q95:.0f} tokens")
    except Exception:
        pass

if __name__ == "__main__":
    print("=" * 60)
    print("Preparing English dataset")
    print("=" * 60)
    prepare_dataset("ml/data/english/train.csv", language="en")
    
    print("\n" + "=" * 60)
    print("Preparing Urdu dataset")
    print("=" * 60)
    # Note: FakUR script saves them to Urdu_Fake.csv and Urdu_Authentic.csv and download_datasets.py merges them.
    # So we should expect merged dataset. But `download_datasets` does not save the merged dataset. Let's fix that.
    prepare_dataset("ml/data/urdu/urdu_combined.csv", language="ur")
