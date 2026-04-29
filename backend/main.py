import sys
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))

# Add parent directory to path to find 'ml' and other root modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models.schemas import PredictionRequest, PredictionResponse, ExplanationResponse
from services.prediction_service import prediction_service
from services.database_service import db_service
import uvicorn

app = FastAPI(
    title="TruthLens AI API",
    description="Multilingual Fake News Detection with Explainability",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to TruthLens AI API", "status": "online"}

@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    try:
        result = prediction_service.predict(request.text, request.language)
        await db_service.save_scan(result.model_dump(), request.text)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/explain", response_model=ExplanationResponse)
async def explain(request: PredictionRequest):
    try:
        result = prediction_service.explain(request.text, request.language)
        # Background task could be used here, but for simplicity we await
        await db_service.save_scan(result.prediction.model_dump(), request.text)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

import traceback

@app.get("/stats")
async def get_stats():
    try:
        stats = await db_service.get_stats()
        return stats
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
