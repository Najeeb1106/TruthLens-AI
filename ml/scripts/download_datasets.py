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
    
    # Load manually downloaded files if they exist
    if os.path.exists("ml/data/urdu/Urdu_Fake.csv") and os.path.exists("ml/data/urdu/Urdu_Authentic.csv"):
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
    else:
        print("Warning: Urdu dataset files not found. Please download them manually.")
        return None

if __name__ == "__main__":
    en_data = download_english_dataset()
    ur_data = download_urdu_dataset()
