import cv2
import numpy as np
import tempfile
import os
import urllib.request

# Download MediaPipe face landmarker model if it doesn't exist
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'face_landmarker.task')
if not os.path.exists(MODEL_PATH):
    print("Downloading MediaPipe face_landmarker.task...")
    urllib.request.urlretrieve(
        'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        MODEL_PATH
    )

import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

def calculate_ear(face_landmarks):
    # MediaPipe FaceMesh eye landmark indices
    # Left eye: horizontal (33, 133), vertical (159, 145)
    # Right eye: horizontal (362, 263), vertical (386, 374)
    def dist(p1_idx, p2_idx):
        p1 = face_landmarks[p1_idx]
        p2 = face_landmarks[p2_idx]
        return np.linalg.norm([p1.x - p2.x, p1.y - p2.y])
        
    left_v = dist(159, 145)
    left_h = dist(33, 133)
    right_v = dist(386, 374)
    right_h = dist(362, 263)
    
    return (left_v / left_h + right_v / right_h) / 2.0

async def analyze_liveness(video_bytes: bytes) -> dict:
    """
    Analyzes a short video clip for blinks and head movements.
    Active challenge-response using MediaPipe FaceLandmarker.
    """
    if not video_bytes or len(video_bytes) < 100:
        return {"liveness_score": 0.0, "spoof_probability": 100.0, "status": "Fail", "message": "Empty or invalid video"}
        
    with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as video_temp:
        video_temp.write(video_bytes)
        video_path = video_temp.name
        
    ears = []
    nose_xs = []
    nose_ys = []
    
    try:
        base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
        options = vision.FaceLandmarkerOptions(
            base_options=base_options,
            running_mode=vision.RunningMode.VIDEO,
            num_faces=1
        )
        
        with vision.FaceLandmarker.create_from_options(options) as landmarker:
            cap = cv2.VideoCapture(video_path)
            fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
            
            frame_idx = 0
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break
                    
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
                
                # Calculate timestamp in milliseconds
                timestamp_ms = int(frame_idx * 1000 / fps)
                
                result = landmarker.detect_for_video(mp_image, timestamp_ms)
                
                if result.face_landmarks and len(result.face_landmarks) > 0:
                    landmarks = result.face_landmarks[0]
                    ears.append(calculate_ear(landmarks))
                    
                    # Track Nose tip (landmark 1)
                    nose_xs.append(landmarks[1].x)
                    nose_ys.append(landmarks[1].y)
                
                frame_idx += 1
                
            cap.release()
            
    except Exception as e:
        print(f"Liveness processing error: {e}")
        return {"liveness_score": 0.0, "spoof_probability": 100.0, "status": "Fail", "message": f"Server processing error: {str(e)}"}
    finally:
        if os.path.exists(video_path):
            os.remove(video_path)

    if len(ears) < 5:
        return {"liveness_score": 0.0, "spoof_probability": 100.0, "status": "Fail", "message": "Video too short or face not detected consistently"}

    min_ear = min(ears)
    max_ear = max(ears)
    ear_variance = max_ear - min_ear
    blink_detected = ear_variance > 0.03 # Threshold for a noticeable blink
    
    nose_movement = np.std(nose_xs) + np.std(nose_ys)
    movement_detected = nose_movement > 0.015 # Threshold for slight head shift
    
    # Active Challenge-Response Evaluation
    if blink_detected and movement_detected:
        score = 98.0
        status = "Pass"
        msg = "Active liveness verified (Blink and head shift detected)."
    elif blink_detected or movement_detected:
        score = 65.0
        status = "Pass"
        msg = "Partial liveness verified (Movement restricted)."
    else:
        score = 5.0
        status = "Fail"
        msg = "No dynamic movement detected. Possible static photo spoof."

    return {
        "liveness_score": score,
        "spoof_probability": 100.0 - score,
        "status": status,
        "message": msg,
        "metrics": {
            "ear_variance": round(ear_variance, 4),
            "nose_movement": round(nose_movement, 4)
        }
    }
