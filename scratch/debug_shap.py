import sys
import os
sys.path.append(os.getcwd())

from ml.explainability import ModelExplainer
import torch

def test_explain():
    print("Starting SHAP test...")
    model_path = "ml/models/en_best.pt"
    try:
        explainer = ModelExplainer(model_path)
        text = "This is a test news article about something fake."
        print(f"Explaining text: {text}")
        contributions = explainer.explain(text)
        print("Success!")
        print(f"Number of contributions: {len(contributions)}")
        for c in contributions[:5]:
            print(f"  {c['token']}: {c['score']}")
    except Exception as e:
        print("\n!!! ERROR DETECTED !!!")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_explain()
