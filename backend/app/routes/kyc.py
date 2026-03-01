from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
from app.utils.security import get_current_user
from app.services.ocr_service import extract_document_data
from app.services.face_service import verify_faces
from app.services.liveness_service import analyze_liveness
from app.services.risk_engine import calculate_fraud_risk
from app.database import get_database
import uuid
from datetime import datetime

router = APIRouter(prefix="/kyc", tags=["KYC Verification"])

@router.post("/upload-document")
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File provided is not an image.")
        
    image_bytes = await file.read()
    
    # 1. OCR text extraction + validation
    ocr_result = await extract_document_data(image_bytes)
    
    if "error" in ocr_result:
        raise HTTPException(status_code=400, detail=ocr_result["error"])
        
    # 2. Assert a face actually exists on the ID (No birth certificates without photos!)
    import tempfile, os
    from deepface import DeepFace
    with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as id_temp:
        id_temp.write(image_bytes)
        id_path = id_temp.name
        
    try:
        faces = DeepFace.extract_faces(img_path=id_path, detector_backend="retinaface", enforce_detection=False)
        if not faces or len(faces) == 0 or faces[0].get("confidence", 0) == 0:
             raise HTTPException(status_code=400, detail="No face detected on the document. Please upload a valid Photo ID.")
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        # If DeepFace crashes for other reasons, we might log it but let's assume it failed validation
        raise HTTPException(status_code=400, detail="Could not detect a clear photo on the document.")
    finally:
        if os.path.exists(id_path):
            os.remove(id_path)
    
    # Normally we would save files to S3/Cloud Storage here and get URL.
    return {
        "message": f"{ocr_result.get('doc_type', 'Document')} uploaded successfully. Photo verified.",
        "doc_confidence": ocr_result.get("confidence"),
        "tampering_score": ocr_result.get("tampering_score"),
        "parsed_metadata": ocr_result.get("raw_text")
    }

@router.post("/face-match")
async def face_match(
    id_image: UploadFile = File(...),
    selfie_image: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    id_bytes = await id_image.read()
    selfie_bytes = await selfie_image.read()
    
    verification_result = await verify_faces(id_bytes, selfie_bytes)
    return verification_result

@router.post("/liveness-check")
async def liveness_check(
    video_frame: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    frame_bytes = await video_frame.read()
    metrics = await analyze_liveness(frame_bytes)
    return metrics

@router.post("/calculate-risk")
async def calculate_risk(
    # In production, we'd reference a session ID. Passing metrics mock payload for Hacky modularity
    doc_confidence: float = Form(...),
    face_similarity: float = Form(...),
    liveness_score: float = Form(...),
    tampering_score: float = Form(0.0),
    emotion: str = Form("neutral"),
    estimated_age: int = Form(0),
    current_user: dict = Depends(get_current_user)
):
    record_id = f"kyc_{uuid.uuid4().hex[:8]}"
    
    doc_data = {"confidence": doc_confidence, "tampering_score": tampering_score}
    face_data = {"similarity_percentage": face_similarity}
    live_data = {"liveness_score": liveness_score}
    
    risk_response = calculate_fraud_risk(doc_data, face_data, live_data, record_id, emotion, estimated_age)
    
    # Save Results to MongoDB
    db = get_database()
    record = {
        "id": record_id,
        "user_email": current_user.get("email"),
        "document_confidence": doc_confidence,
        "face_similarity": face_similarity,
        "liveness_score": liveness_score,
        "metadata_risk": tampering_score,
        "emotion": emotion,
        "estimated_age": estimated_age,
        "risk_score": risk_response.final_risk_score,
        "risk_category": risk_response.risk_category,
        "explanation": risk_response.explanation,
        "status": "Pending Admin Review",
        "created_at": datetime.utcnow()
    }
    await db["kyc_records"].insert_one(record)
    
    return JSONResponse(
        content=jsonable_encoder(risk_response),
        headers={"Cache-Control": "no-store", "Pragma": "no-cache"}
    )
