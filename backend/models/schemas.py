from pydantic import BaseModel, Field
from typing import List, Optional

class PredictionRequest(BaseModel):
    text: str = Field(..., min_length=10, description="The news text to analyze.")
    language: str = Field("auto", description="Language of the text (en, ur, or auto).")

class PredictionResponse(BaseModel):
    is_fake: bool
    confidence: float
    label: str
    language: str

class SHAPContribution(BaseModel):
    token: str
    score: float

class ExplanationResponse(BaseModel):
    prediction: PredictionResponse
    contributions: List[SHAPContribution]
    explanation_text: str
