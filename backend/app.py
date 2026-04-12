"""
app.py - Fake News Detection API
=================================
FastAPI backend that loads a trained ML model and exposes a /predict endpoint.

Usage:
    python app.py
    # OR using uvicorn directly:
    uvicorn app:app --host 0.0.0.0 --port 8000 --reload
"""

import os
import sys
import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorClient
import datetime

# Add current directory to path for local imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from utils.preprocess import clean_text
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


# ─────────────────────────────────────────────
# App Initialization
# ─────────────────────────────────────────────

app = FastAPI(
    title="Fake News Detection API",
    description="Detects whether a news article or headline is FAKE or REAL.",
    version="1.0.0",
)

# Enable CORS — allows your frontend (React, Vue, etc.) to call this API
# In production, replace "*" with your actual frontend domain
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],           # Allow all origins (restrict in production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────
# Load Model & Vectorizer at Startup
# ─────────────────────────────────────────────

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
MODEL_PATH = os.path.join(MODEL_DIR, "model.pkl")
VECTORIZER_PATH = os.path.join(MODEL_DIR, "vectorizer.pkl")

# MongoDB Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "fakenews_db")
COLLECTION_NAME = os.getenv("COLLECTION_NAME", "predictions")

db_client = None
db = None

# These will hold the loaded artifacts globally
model = None
vectorizer = None


@app.on_event("startup")
async def startup_event():
    """
    Connect to MongoDB and load ML artifacts on startup.
    """
    global model, vectorizer, db_client, db

    # 1. MongoDB Connection
    try:
        db_client = AsyncIOMotorClient(MONGO_URI)
        db = db_client[DB_NAME]
        # Check connection
        await db_client.admin.command('ping')
        print(f"✅ Connected to MongoDB at {MONGO_URI}")
    except Exception as e:
        print(f"❌ Could not connect to MongoDB: {e}")
        # We continue even if DB fails, but history won't work

    # 2. ML Artifacts
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError(
            f"Model not found at {MODEL_PATH}. "
            "Please run: python model/train_model.py"
        )
    if not os.path.exists(VECTORIZER_PATH):
        raise RuntimeError(
            f"Vectorizer not found at {VECTORIZER_PATH}. "
            "Please run: python model/train_model.py"
        )

    model = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECTORIZER_PATH)
    print("✅ Model and vectorizer loaded successfully.")


@app.on_event("shutdown")
async def shutdown_event():
    """Close MongoDB connection on shutdown."""
    if db_client:
        db_client.close()
        print("🔌 MongoDB connection closed.")


# ─────────────────────────────────────────────
# Request / Response Schemas
# ─────────────────────────────────────────────

class PredictRequest(BaseModel):
    """Schema for the incoming prediction request."""
    text: str = Field(
        ...,
        min_length=5,
        description="The news article or headline to classify.",
        example="Scientists discover new treatment for Alzheimer's disease.",
    )


class PredictResponse(BaseModel):
    """Schema for the prediction response."""
    prediction: str = Field(..., description="FAKE or REAL")
    confidence: float = Field(..., description="Model confidence (0.0 – 1.0)")
    cleaned_text: str = Field(..., description="Text after preprocessing (for transparency)")


# ─────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────

@app.get("/", summary="Health Check")
def root():
    """Simple health check to confirm the API is running."""
    return {"status": "ok", "message": "Fake News Detection API is live 🚀"}


@app.post("/predict", response_model=PredictResponse, summary="Classify News Text")
async def predict(request: PredictRequest):
    """
    Accepts a news article or headline and returns:
    - prediction : "FAKE" or "REAL"
    - confidence : probability score from 0.0 to 1.0
    - cleaned_text: preprocessed version of the input (transparency)

    Steps:
        1. Clean/preprocess the input text
        2. Transform using TF-IDF vectorizer
        3. Run logistic regression prediction
        4. Return label + confidence probability
    """
    # Ensure model is loaded
    if model is None or vectorizer is None:
        raise HTTPException(status_code=503, detail="Model not loaded. Try again shortly.")

    # Step 1: Preprocess
    cleaned = clean_text(request.text)
    if not cleaned.strip():
        raise HTTPException(
            status_code=422,
            detail="Text is empty after preprocessing. Please provide more meaningful content.",
        )

    # Step 2: Vectorize
    features = vectorizer.transform([cleaned])

    # Step 3: Predict
    # predict_proba returns [[prob_fake, prob_real]]
    probabilities = model.predict_proba(features)[0]
    predicted_class = int(np.argmax(probabilities))   # 0 = FAKE, 1 = REAL
    confidence = float(probabilities[predicted_class])

    # Step 4: Map to label
    label = "REAL" if predicted_class == 1 else "FAKE"

    response = PredictResponse(
        prediction=label,
        confidence=round(confidence, 4),
        cleaned_text=cleaned,
    )

    # Step 5: Save to MongoDB
    if db is not None:
        try:
            document = {
                "input_text": request.text,
                "prediction": response.prediction,
                "confidence": response.confidence,
                "timestamp": datetime.datetime.utcnow()
            }
            await db[COLLECTION_NAME].insert_one(document)
        except Exception as e:
            print(f"⚠️ Failed to save prediction to history: {e}")

    return response


@app.get("/history", summary="Get Recent Prediction History")
async def get_history(limit: int = 5):
    """
    Fetches the last N predictions from MongoDB.
    """
    if db is None:
        return []
    
    try:
        cursor = db[COLLECTION_NAME].find().sort("timestamp", -1).limit(limit)
        results = await cursor.to_list(length=limit)
        
        # Convert ObjectId and datetime to string/ISO format
        history = []
        for res in results:
            history.append({
                "id": str(res["_id"]),
                "text": res["input_text"],
                "prediction": res["prediction"],
                "confidence": res["confidence"],
                "timestamp": res["timestamp"].isoformat()
            })
        return history
    except Exception as e:
        print(f"❌ Error fetching history: {e}")
        return []


@app.get("/health", summary="Detailed Health Check")
def health():
    """Returns model load status."""
    return {
        "api": "running",
        "model_loaded": model is not None,
        "vectorizer_loaded": vectorizer is not None,
    }


# ─────────────────────────────────────────────
# Run Server
# ─────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    print("🚀 Starting Fake News Detection API...")
    uvicorn.run(
        "app:app",
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", 8000)),
        reload=os.getenv("DEBUG", "True").lower() == "true",
    )