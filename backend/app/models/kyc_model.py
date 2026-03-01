from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime

class KycRecordResponse(BaseModel):
    id: str
    user_id: str
    status: str
    risk_category: str
    risk_score: float
    explanation: List[str]
    document_confidence: Optional[float] = None
    face_similarity: Optional[float] = None
    liveness_score: Optional[float] = None
    created_at: datetime
    
class OcrResponse(BaseModel):
    name: Optional[str] = None
    dob: Optional[str] = None
    id_number: Optional[str] = None
    confidence_score: float
    tampering_score: float

class FaceMatchResponse(BaseModel):
    similarity_percentage: float
    match_status: bool
    confidence_score: float

class LivenessResponse(BaseModel):
    liveness_score: float
    spoof_probability: float
    status: str
    
class RiskScoreResponse(BaseModel):
    final_risk_score: float
    risk_category: str
    explanation: List[str]
    kyc_id: str
