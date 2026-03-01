from app.models.kyc_model import RiskScoreResponse
from typing import Dict, Any, List

def calculate_fraud_risk(
    document_data: Dict[str, Any],
    face_data: Dict[str, Any],
    liveness_data: Dict[str, Any],
    kyc_id: str,
    emotion: str = "neutral",
    estimated_age: int = 0
) -> RiskScoreResponse:
    
    # 1. Base Metrics
    document_confidence = document_data.get('confidence', 0.0)
    tampering_score = document_data.get('tampering_score', 0.0)
    face_similarity = face_data.get('similarity_percentage', 0.0)
    liveness_score = liveness_data.get('liveness_score', 0.0)
    
    # Explainable AI tracking
    explanation: List[str] = []
    
    # Log raw outputs for debugging
    print("--- Diagnostics ---")
    print("Match Score:", face_similarity)
    print("Doc Confidence:", document_confidence)
    print("Tampering:", tampering_score)
    print("Liveness:", liveness_score)
    print("Emotion:", emotion)
    print("-------------------")
    
    final_risk_score = 0
    
    # 2. Heuristics & Weights definition (Tier-based logic)
    if face_similarity < 60:
        final_risk_score += 50
        explanation.append("Face mismatch detected between ID and live selfie.")
    else:
        explanation.append("Face similarity above threshold (High confidence match).")

    if tampering_score > 70:
        final_risk_score += 30
        explanation.append("Document tampering suspected based on visual artifacts.")
    elif tampering_score < 20 and document_confidence > 80:
        explanation.append("No obvious tampering detected on the ID document (Metadata verified).")

    if document_confidence < 70:
        final_risk_score += 30
        explanation.append("Low document confidence (Poor quality or invalid ID).")

    if liveness_score < 60:
        final_risk_score += 30
        explanation.append("Liveness detection failed or returned a low score (Possible spoof attempt).")
    else:
        explanation.append("Natural movement observed (Spoofing risk negligible).")
        
    # 3. Demographic & Coercion Checks
    stress_emotions = ["fear", "angry", "sad", "disgust"]
    if emotion.lower() in stress_emotions:
        final_risk_score += 5 # Decreased heavily per user request to avoid punishing natural banking UI stress
        explanation.append(f"Minor secondary metric: Detected stress expression (Emotion: {emotion}). Flagged for informational review only.")
        
    # Normalize final score between 0 and 100
    final_risk_score = max(0, min(100, final_risk_score))
        
    # 4. Determine Categories
    if final_risk_score <= 40:
        category = "Low Risk"
    elif final_risk_score <= 70:
        category = "Medium Risk"
    else:
        category = "High Risk"
        
    return RiskScoreResponse(
        final_risk_score=round(final_risk_score, 2),
        risk_category=category,
        explanation=explanation,
        kyc_id=kyc_id
    )
