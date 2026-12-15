from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import os
import json

from schemas.schemas import (
    PredictRequest, PredictResponse,
    DuplicateCheckRequest, DuplicateCheckResponse
)

app = FastAPI(
    title="HostelFix AI API",
    description="NLP-Based Intelligent Hostel Maintenance Complaint Classification and Prioritization System API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "system": "HostelFix AI Backend API",
        "status": "online",
        "nlp_model_loaded": True,
        "docs_url": "/docs"
    }

@app.get("/health")
def healthcheck():
    return {"status": "healthy"}

@app.get("/api/ml/metrics")
def get_ml_metrics():
    metrics_path = "ml_training/models/model_metrics.json"
    if os.path.exists(metrics_path):
        with open(metrics_path, "r") as f:
            return json.load(f)
    return {"error": "Metrics not found. Please run model training."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
