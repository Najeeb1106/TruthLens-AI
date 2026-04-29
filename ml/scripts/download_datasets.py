import os
import zipfile
import requests
from datasets import load_dataset
import pandas as pd
from io import BytesIO

def download_english_dataset():
    """Download LIAR dataset from Hugging Face"""
    print("Downloading LIAR dataset...")
    liar = load_dataset("liar", trust_remote_code=True)
    
    # LIAR has fine-grained labels (6 classes), map to binary
    label_map = {
        3: 0,  # true
        2: 0,  # mostly-true
        1: 1,  # half-true
        4: 1,  # barely-true
        0: 1,  # false
        5: 1   # pants-fire
    }
    
    # Convert to binary
    for split in ["train", "validation", "test"]:
        df = liar[split].to_pandas()
        df["label"] = df["label"].map(label_map)
        
        # Save
        os.makedirs("ml/data/english", exist_ok=True)
        df.to_csv(f"ml/data/english/{split}.csv", index=False)
        print(f"Saved {split}: {len(df)} samples")
    
    return liar

def download_urdu_dataset():
    """
    Download and process Urdu Fake News Dataset from MaazAmjad
    Source: https://github.com/MaazAmjad/Datasets-for-Urdu-news
    """
    url = "https://github.com/MaazAmjad/Datasets-for-Urdu-news/raw/master/Urdu%20Fake%20News%20Dataset.zip"
    data_dir = "ml/data/urdu"
    os.makedirs(data_dir, exist_ok=True)
    
    combined_path = os.path.join(data_dir, "urdu_combined.csv")
    
    if os.path.exists(combined_path):
        print(f"Urdu dataset already exists at {combined_path}")
        return pd.read_csv(combined_path)

    print(f"Downloading Urdu dataset from {url}...")
    try:
        response = requests.get(url)
        response.raise_for_status()
        
        with zipfile.ZipFile(BytesIO(response.content)) as zip_ref:
            zip_ref.extractall(data_dir)
        print("Extraction complete.")
    except Exception as e:
        print(f"Error downloading/extracting: {e}")
        return None

    # Process extracted files
    # Structure: ml/data/urdu/1.Corpus/{Train|Test}/{Fake|Real}/*.txt
    corpus_root = os.path.join(data_dir, "1.Corpus")
    data = []
    
    for split in ["Train", "Test"]:
        for label_name, label_val in [("Fake", 1), ("Real", 0)]:
            folder = os.path.join(corpus_root, split, label_name)
            if not os.path.exists(folder):
                continue
            
            for filename in os.listdir(folder):
                if filename.endswith(".txt"):
                    filepath = os.path.join(folder, filename)
                    try:
                        with open(filepath, "r", encoding="utf-8") as f:
                            text = f.read().strip()
                            if text:
                                data.append({"text": text, "label": label_val, "split": split.lower()})
                    except Exception as e:
                        print(f"Error reading {filepath}: {e}")

    urdu_df = pd.DataFrame(data)
    urdu_df.to_csv(combined_path, index=False)
    
    print(f"Created {combined_path} with {len(urdu_df)} samples")
    print(f"  Real: {(urdu_df['label']==0).sum()}, Fake: {(urdu_df['label']==1).sum()}")
    
    return urdu_df

if __name__ == "__main__":
    print("=" * 60)
    print("Fetching English Dataset")
    print("=" * 60)
    en_data = download_english_dataset()
    
    print("\n" + "=" * 60)
    print("Fetching Urdu Dataset")
    print("=" * 60)
    ur_data = download_urdu_dataset()
