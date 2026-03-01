import cv2
import numpy as np
from deepface import DeepFace
from app.utils.image_processing import decode_image_bytes
import tempfile
import os

async def verify_faces(id_image_bytes: bytes, selfie_image_bytes: bytes) -> dict:
    """
    Compares two images using DeepFace embeddings.
    Extracts face from ID and attempts to match with Selfie.
    """
    id_img = decode_image_bytes(id_image_bytes)
    selfie_img = decode_image_bytes(selfie_image_bytes)
    
    # Strip Alpha Channel (RGBA -> RGB) to prevent tensor match failures
    if len(id_img.shape) == 3 and id_img.shape[2] == 4:
        id_img = cv2.cvtColor(id_img, cv2.COLOR_BGRA2BGR)
    if len(selfie_img.shape) == 3 and selfie_img.shape[2] == 4:
        selfie_img = cv2.cvtColor(selfie_img, cv2.COLOR_BGRA2BGR)

    # Pre-process ID image: Extract face, crop tight, apply CLAHE
    try:
        faces = DeepFace.extract_faces(img_path=id_img, detector_backend="retinaface", enforce_detection=False)
        if faces and len(faces) > 0:
            # Sort by highest confidence to avoid extracting random background square/QR codes
            best_face = max(faces, key=lambda f: f.get('confidence', 0))
            
            facial_area = best_face.get('facial_area', {})
            x, y = facial_area.get('x', 0), facial_area.get('y', 0)
            w, h = facial_area.get('w', id_img.shape[1]), facial_area.get('h', id_img.shape[0])
            
            # Tighten crop by ~5% on each edge to remove backgrounds or card edges entirely
            mx = int(w * 0.05)
            my = int(h * 0.05)
            new_x = max(0, x + mx)
            new_y = max(0, y + my)
            new_w = max(1, w - 2 * mx)
            new_h = max(1, h - 2 * my)
            
            cropped = id_img[new_y:new_y + new_h, new_x:new_x + new_w]
            if cropped.size > 0:
                # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization) in LAB space
                lab = cv2.cvtColor(cropped, cv2.COLOR_BGR2LAB)
                l, a, b = cv2.split(lab)
                clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
                cl = clahe.apply(l)
                merged = cv2.merge((cl, a, b))
                id_img = cv2.cvtColor(merged, cv2.COLOR_LAB2BGR)
                
                # Debug output to check what was cropped!
                cv2.imwrite("debug_extracted_id_face.jpg", id_img)
    except Exception as e:
        print(f"ID face extraction/preprocessing failed, falling back to full image. Error: {e}")
    
    # DeepFace operations often expect paths rather than raw memory streams
    with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as id_temp, \
         tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as selfie_temp:
             
         cv2.imwrite(id_temp.name, id_img)
         cv2.imwrite(selfie_temp.name, selfie_img)
         
         id_path = id_temp.name
         selfie_path = selfie_temp.name
         
    try:
        # Distance metric (Cosine similarity) with Facenet512 for superior identity distinction
        result = DeepFace.verify(
            img1_path=id_path,
            img2_path=selfie_path,
            model_name="Facenet512",
            detector_backend="retinaface",
            distance_metric="cosine",
            enforce_detection=False # Allows process even if ID face is small
        )
        
        # Use the dynamic threshold for the chosen model
        distance = result.get('distance', 1.0)
        threshold = result.get('threshold', 0.68) # Facenet512 cosine threshold is usually ~0.30
        
        # Calculate a realistic percentage based on continuous scaling curve
        # Maximum possible Cosine distance is ~2.0, but practical worst is usually around 1.2
        max_dist = 1.0
        similarity = max(0.0, (1.0 - (distance / max_dist)) * 100.0)
        similarity = min(100.0, similarity)
        
        # Step 2: Advanced Coercion & Demographic detection
        # We explicitly wrap this in a deep try/except to prevent the entire KYC from failing if analyze fails
        demographics = {
            "dominant_emotion": "neutral",
            "estimated_age": 0,
            "gender": "unknown"
        }
        
        try:
            analysis = DeepFace.analyze(
                img_path=selfie_path,
                actions=["emotion", "age", "gender"],
                enforce_detection=False,
                detector_backend="retinaface"
            )
            if isinstance(analysis, list) and len(analysis) > 0:
                face_data = analysis[0]
                demographics["dominant_emotion"] = face_data.get("dominant_emotion", "neutral")
                demographics["estimated_age"] = face_data.get("age", 0)
                
                # Handling gender dictionary format returned by DeepFace
                gender_dict = face_data.get("gender", {})
                if isinstance(gender_dict, dict):
                     # Usually {'Woman': 99.9, 'Man': 0.01}
                     # Find the key with the highest value
                     if gender_dict:
                         demographics["gender"] = max(gender_dict, key=gender_dict.get)
                else:
                     demographics["gender"] = str(gender_dict)
        except Exception as e:
            print(f"Demographic analysis failed, skipping. Error: {e}")
        
        return {
            "is_match": result.get('verified', False),
            "similarity_percentage": similarity,
            "distance": distance,
            "threshold": threshold,
            "demographics": demographics
        }
        
    finally:
        # Clean up temporaries
        if os.path.exists(id_path):
            os.remove(id_path)
        if os.path.exists(selfie_path):
            os.remove(selfie_path)
