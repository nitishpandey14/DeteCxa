"""
MailSentra AI - ML Evaluation Script
Evaluates the trained model on test data and verifies classification metrics.
"""

import os
import json
import joblib
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "spam_classifier.joblib")
METRICS_PATH = os.path.join(BASE_DIR, "models", "model_metrics.json")
DATASET_PATH = os.path.join(BASE_DIR, "datasets", "emails.csv")


def evaluate():
    if not os.path.exists(MODEL_PATH):
        print(f"Error: Model not found at {MODEL_PATH}. Run train_model.py first.")
        return

    model = joblib.load(MODEL_PATH)
    print(f"Loaded trained pipeline from {MODEL_PATH}")

    if os.path.exists(METRICS_PATH):
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            metrics = json.load(f)
        print("\n=== Current Model Benchmark Metrics ===")
        print(f"Architecture       : {metrics.get('model_architecture')}")
        print(f"Accuracy           : {metrics.get('accuracy') * 100:.2f}%")
        print(f"Precision          : {metrics.get('precision') * 100:.2f}%")
        print(f"Recall             : {metrics.get('recall') * 100:.2f}%")
        print(f"F1-Score           : {metrics.get('f1_score') * 100:.2f}%")
        print(f"Confusion Matrix   : {metrics.get('confusion_matrix')}")

    if os.path.exists(DATASET_PATH):
        df = pd.read_csv(DATASET_PATH)
        df["text"] = (df["subject"].fillna("") + " " + df["body"].fillna("")).str.lower()
        df["y_true"] = df["label"].apply(lambda x: 1 if str(x).lower().strip() == "spam" else 0)

        preds = model.predict(df["text"])
        probs = model.predict_proba(df["text"])[:, 1]

        print("\n=== Full Corpus Evaluation Summary ===")
        print(classification_report(df["y_true"], preds, target_names=["Ham / Safe", "Spam / Phishing"]))

        print("\n=== Sample Predictor Smoke Test ===")
        test_samples = [
            ("Safe Meeting", "Hey, are you free for coffee tomorrow at 10 AM?"),
            ("Phishing Alert", "URGENT: Your account is suspended! Click http://192.168.1.1/login to enter your password."),
            ("Promotional", "Exclusive 50% discount on shoes this weekend with code SALE50!"),
        ]
        for subj, body in test_samples:
            text = f"{subj} {body}".lower()
            prob = model.predict_proba([text])[0][1]
            pred = "SPAM / MALICIOUS" if prob > 0.5 else "HAM / SAFE"
            print(f"[{pred} | P(Spam)={prob:.4f}] Subject: '{subj}'")


if __name__ == "__main__":
    evaluate()
