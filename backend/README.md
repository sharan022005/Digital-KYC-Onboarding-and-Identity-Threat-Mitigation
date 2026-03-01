# SurakshaKYC Backend API

Production-ready, scalable AI-powered backend for Digital KYC verification.

## Architecture Highlights
* **FastAPI:** Async routes built for performance.
* **Motor & MongoDB:** Asynchronous document storage for user and application logs.
* **Auth:** Secure JWTs handling `/auth/register` and `/auth/login`.

## Core AI Integrations
1. **EasyOCR:** Text and field extraction from Indian IDs (PAN, Aadhaar).
2. **DeepFace:** Generates facial embeddings mapping the document to the webcam selfie (`cosine` distance).
3. **MediaPipe Face Mesh:** Scans for real-time natural head variations and blink depth.

## Local Setup

### 1. Requirements
Ensure Python 3.10 is installed and active.

### 2. Environment Variables (.env)
Create a `.env` in the root `backend/` directory:
```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=suraksha_kyc
SECRET_KEY=yoursecretkey
```

### 3. Execution
```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Swagger UI will be accessible at: `http://localhost:8000/docs`

## Docker Deployment

Build and run containerized service mapped to host port 8000.
```bash
docker build -t surakshakyc-backend .
docker run -d -p 8000:8000 --env-file .env surakshakyc-backend
```
