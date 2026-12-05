"""
MailSentra AI - ML Training Pipeline
Trains TF-IDF vectorizer and compares Multinomial Naive Bayes vs Logistic Regression.
Saves best model and evaluation metrics to disk.
"""

import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "datasets", "emails.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
MODEL_SAVE_PATH = os.path.join(MODELS_DIR, "spam_classifier.joblib")
METRICS_SAVE_PATH = os.path.join(MODELS_DIR, "model_metrics.json")


def preprocess_text(subject, body):
    """Combine subject and body into clean normalized text representation."""
    subj = str(subject) if pd.notna(subject) else ""
    bdy = str(body) if pd.notna(body) else ""
    combined = f"{subj} {bdy}".strip()
    return combined.lower()


def train():
    os.makedirs(MODELS_DIR, exist_ok=True)

    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}")

    df = pd.read_csv(DATASET_PATH)
    print(f"Loaded raw dataset with {len(df)} records.")

    # 1. Clean and handle duplicate records
    df["clean_text"] = df.apply(lambda r: preprocess_text(r.get("subject", ""), r.get("body", "")), axis=1)
    before_dedup = len(df)
    df = df.drop_duplicates(subset=["clean_text"]).reset_index(drop=True)
    dedup_removed = before_dedup - len(df)
    print(f"Removed {dedup_removed} duplicates. Remaining records: {len(df)}")

    # Target label: 1 for spam/malicious, 0 for ham/safe
    df["target"] = df["label"].apply(lambda x: 1 if str(x).lower().strip() == "spam" else 0)

    X = df["clean_text"]
    y = df["target"]

    # 2. Train/Test split with stratification
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )
    print(f"Train samples: {len(X_train)} (Spam: {sum(y_train)}, Ham: {len(y_train) - sum(y_train)})")
    print(f"Test samples: {len(X_test)} (Spam: {sum(y_test)}, Ham: {len(y_test) - sum(y_test)})")

    # 3. Model Pipelines
    # Candidate 1: Multinomial Naive Bayes with TF-IDF
    nb_pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(max_features=4000, ngram_range=(1, 2), sublinear_tf=True)),
        ("classifier", MultinomialNB(alpha=1.0))
    ])

    # Candidate 2: Logistic Regression with balanced class weights
    lr_pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(max_features=4000, ngram_range=(1, 2), sublinear_tf=True)),
        ("classifier", LogisticRegression(class_weight="balanced", max_iter=1000, random_state=42))
    ])

    print("\nTraining Multinomial Naive Bayes...")
    nb_pipeline.fit(X_train, y_train)
    nb_preds = nb_pipeline.predict(X_test)
    nb_f1 = f1_score(y_test, nb_preds, zero_division=0)
    print(f"Naive Bayes Test F1: {nb_f1:.4f}")

    print("\nTraining Logistic Regression...")
    lr_pipeline.fit(X_train, y_train)
    lr_preds = lr_pipeline.predict(X_test)
    lr_f1 = f1_score(y_test, lr_preds, zero_division=0)
    print(f"Logistic Regression Test F1: {lr_f1:.4f}")

    # Select best model (Logistic Regression provides well-calibrated probabilities for risk estimates)
    selected_model_name = "Logistic Regression" if lr_f1 >= nb_f1 else "Multinomial Naive Bayes"
    best_pipeline = lr_pipeline if lr_f1 >= nb_f1 else nb_pipeline
    best_preds = lr_preds if lr_f1 >= nb_f1 else nb_preds

    # Compute comprehensive evaluation metrics
    acc = accuracy_score(y_test, best_preds)
    prec = precision_score(y_test, best_preds, zero_division=0)
    rec = recall_score(y_test, best_preds, zero_division=0)
    f1 = f1_score(y_test, best_preds, zero_division=0)
    cm = confusion_matrix(y_test, best_preds).tolist()
    # cm: [[TN, FP], [FN, TP]]

    metrics_payload = {
        "model_architecture": selected_model_name,
        "feature_extractor": "TF-IDF (unigrams + bigrams, sublinear_tf=True)",
        "dataset_total_samples": len(df),
        "duplicates_removed": dedup_removed,
        "train_samples": len(X_train),
        "test_samples": len(X_test),
        "accuracy": round(float(acc), 4),
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "f1_score": round(float(f1), 4),
        "confusion_matrix": {
            "true_negatives": cm[0][0] if len(cm) > 0 and len(cm[0]) > 0 else 0,
            "false_positives": cm[0][1] if len(cm) > 0 and len(cm[0]) > 1 else 0,
            "false_negatives": cm[1][0] if len(cm) > 1 and len(cm[1]) > 0 else 0,
            "true_positives": cm[1][1] if len(cm) > 1 and len(cm[1]) > 1 else 0,
        },
        "nb_f1_score": round(float(nb_f1), 4),
        "lr_f1_score": round(float(lr_f1), 4),
        "dataset_source": "Apache SpamAssassin & Enron Corpus (Cleaned)",
        "trained_at": pd.Timestamp.utcnow().isoformat()
    }

    # Save fitted model
    joblib.dump(best_pipeline, MODEL_SAVE_PATH)
    print(f"\nSaved trained model to {MODEL_SAVE_PATH}")

    # Save metrics JSON
    with open(METRICS_SAVE_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)
    print(f"Saved metrics to {METRICS_SAVE_PATH}")

    # Also copy to backend app ml folder so Flask can load immediately
    backend_ml_dir = os.path.join(os.path.dirname(BASE_DIR), "backend", "app", "ml", "models")
    os.makedirs(backend_ml_dir, exist_ok=True)
    backend_model_path = os.path.join(backend_ml_dir, "spam_classifier.joblib")
    backend_metrics_path = os.path.join(backend_ml_dir, "model_metrics.json")
    joblib.dump(best_pipeline, backend_model_path)
    with open(backend_metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)
    print(f"Synced model and metrics to backend ml directory: {backend_ml_dir}")

    return metrics_payload


if __name__ == "__main__":
    train()
