import easyocr
from typing import Dict, Any
from app.utils.image_processing import decode_image_bytes

# Initialize reader globally to prevent reloading on every call (requires some memory)
# Using 'en' for English, can add 'hi' for Hindi if Aadhaar is dual language
reader = easyocr.Reader(['en'], gpu=False) 

async def extract_document_data(image_bytes: bytes) -> Dict[str, Any]:
    """
    Simulated deep extraction of document data.
    Uses EasyOCR to pull text blocks, then runs heuristic regex/parsing for fields.
    """
    image_np = decode_image_bytes(image_bytes)
    
    # Run OCR. detail=0 returns just strings
    results = reader.readtext(image_np, detail=1)
    
    raw_text = []
    overall_confidence = 0.0
    
    for (bbox, text, prob) in results:
        raw_text.append(text)
        overall_confidence += prob
    
    if len(results) > 0:
        overall_confidence = overall_confidence / len(results)
        
    full_text = " ".join(raw_text).upper()
    
    # Document Type Validation Rules
    name = None
    id_number = None
    doc_type = "Unknown"
    is_valid_type = False
    
    # Check for Aadhaar (usually has "GOVERNMENT OF INDIA" and "AADHAAR")
    if "GOVERNMENT OF INDIA" in full_text or "AADHAAR" in full_text:
        is_valid_type = True
        doc_type = "Aadhaar"
    # Check for PAN (usually has "INCOME TAX DEPARTMENT")
    elif "INCOME TAX DEPARTMENT" in full_text or "INCOMETAX" in full_text or "PAN" in full_text:
        is_valid_type = True
        doc_type = "PAN"
    # Check for Passport ("REPUBLIC OF INDIA" or "PASSPORT")
    elif "PASSPORT" in full_text or "REPUBLIC OF INDIA" in full_text:
        is_valid_type = True
        doc_type = "Passport"
        
    if not is_valid_type:
        return {
            "error": "Invalid Document Type. Please upload a clear photo of your Aadhaar, PAN, or Passport."
        }
        
    import cv2
    
    # Simulated tampering detection (e.g. looking for blurry areas, Moiré patterns from screen recordings)
    laplacian_var = cv2.Laplacian(image_np, cv2.CV_64F).var()
    
    # A very sharp image has high variance. A blurry/edited image has low variance.
    # We map this variance to a mock tampering probability score (0.0 to 1.0)
    if laplacian_var > 1000:
        tampering_score = 0.02 # Very sharp, likely original
    elif laplacian_var > 500:
        tampering_score = 0.15 # Slightly blurry, minimal risk
    elif laplacian_var > 100:
        tampering_score = 0.45 # Blurry or compressed, medium risk
    else:
        tampering_score = 0.85 # Very blurry, high risk of tampering or screen photo
    
    return {
        "raw_text": raw_text,
        "confidence": overall_confidence * 100, # convert to percentage
        "tampering_score": tampering_score * 100
    }
