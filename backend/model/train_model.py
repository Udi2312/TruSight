"""
train_model.py - ML Model Training Script
==========================================
Trains a Logistic Regression model on fake news data using TF-IDF features.
Run this script once to generate model.pkl and vectorizer.pkl.

Usage:
    python model/train_model.py
"""

import os
import sys
import numpy as np
import pandas as pd
import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, classification_report

# Add parent directory to path so we can import utils
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.preprocess import clean_text


# ─────────────────────────────────────────────
# STEP 1: Generate / Load Dataset
# ─────────────────────────────────────────────

def load_dataset() -> pd.DataFrame:
    # Build path relative to this script's location
    script_dir  = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.dirname(script_dir)

    fake_path = os.path.join(backend_dir, "data", "Fake.csv")
    true_path = os.path.join(backend_dir, "data", "True.csv")

    print(f"📂  Loading Fake news from : {fake_path}")
    print(f"📂  Loading Real news from : {true_path}")

    fake_df = pd.read_csv(fake_path)
    true_df = pd.read_csv(true_path)

    # Add labels: 0 = FAKE, 1 = REAL
    fake_df["label"] = 0
    true_df["label"] = 1

    # Combine title + text for richer features
    fake_df["text"] = fake_df["title"] + " " + fake_df["text"]
    true_df["text"] = true_df["title"] + " " + true_df["text"]

    # Keep only what we need
    df = pd.concat([fake_df[["text", "label"]], true_df[["text", "label"]]])

    return df.sample(frac=1, random_state=42).reset_index(drop=True)


# ─────────────────────────────────────────────
# STEP 2: Preprocess
# ─────────────────────────────────────────────

def preprocess_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """Apply text cleaning to all rows in the dataset."""
    print("🔄 Preprocessing text data...")
    df["clean_text"] = df["text"].apply(clean_text)
    # Drop rows where cleaning resulted in empty string
    df = df[df["clean_text"].str.strip() != ""].reset_index(drop=True)
    return df


# ─────────────────────────────────────────────
# STEP 3: Train
# ─────────────────────────────────────────────

def train(df: pd.DataFrame):
    """
    Vectorize text and train a Logistic Regression classifier.

    Returns:
        model       : Trained LogisticRegression
        vectorizer  : Fitted TfidfVectorizer
        metrics     : dict with accuracy and report
    """
    X = df["clean_text"]
    y = df["label"]

    # Train/test split (80/20)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # TF-IDF Vectorization
    # max_features limits vocabulary size to top N words (keeps model lightweight)
    print("📐 Fitting TF-IDF Vectorizer...")
    vectorizer = TfidfVectorizer(
        max_features=10000,
        ngram_range=(1, 2),      # Unigrams and bigrams
        sublinear_tf=True,        # Apply log normalization to TF
        min_df=1,                 # Min document frequency
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # Logistic Regression
    # C=1.0 is regularization strength; max_iter increased for convergence
    print("🧠 Training Logistic Regression model...")
    model = LogisticRegression(C=1.0, max_iter=1000, random_state=42)
    model.fit(X_train_vec, y_train)

    # Evaluate
    y_pred = model.predict(X_test_vec)
    accuracy = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred, target_names=["FAKE", "REAL"])

    print(f"\n✅ Model Accuracy: {accuracy * 100:.2f}%")
    print("\n📊 Classification Report:")
    print(report)

    return model, vectorizer, {"accuracy": accuracy, "report": report}


# ─────────────────────────────────────────────
# STEP 4: Save artifacts
# ─────────────────────────────────────────────

def save_artifacts(model, vectorizer, model_dir: str):
    """Save trained model and vectorizer to disk using joblib."""
    os.makedirs(model_dir, exist_ok=True)

    model_path = os.path.join(model_dir, "model.pkl")
    vectorizer_path = os.path.join(model_dir, "vectorizer.pkl")

    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vectorizer_path)

    print(f"\n💾 Model saved      → {model_path}")
    print(f"💾 Vectorizer saved → {vectorizer_path}")


# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────

if __name__ == "__main__":
    print("=" * 50)
    print("   Fake News Detection — Model Training")
    print("=" * 50)

    # Determine paths relative to this file
    script_dir = os.path.dirname(os.path.abspath(__file__))

    # Load data
    # To use your own CSV, replace the line below with:
    #   df = pd.read_csv("path/to/your/dataset.csv")[["text", "label"]]
    df = load_dataset()
    print(f"\n📦 Dataset loaded: {len(df)} samples")
    print(f"   FAKE: {(df['label'] == 0).sum()} | REAL: {(df['label'] == 1).sum()}")

    # Preprocess
    df = preprocess_dataset(df)

    # Train
    model, vectorizer, metrics = train(df)

    # Save
    save_artifacts(model, vectorizer, model_dir=script_dir)

    print("\n🎉 Training complete! You can now start the API server.")
    print("   Run: python app.py")