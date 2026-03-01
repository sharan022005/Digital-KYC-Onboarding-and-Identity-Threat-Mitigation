import os
import sys
from unittest.mock import MagicMock

os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"
os.environ["TF_USE_LEGACY_KERAS"] = "1"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2" # Suppress INFO and WARNING messages from TensorFlow

# Mock mediapipe.python which is missing in some Windows wheels but imported by DeepFace unconditionally
if "mediapipe.python" not in sys.modules:
    sys.modules["mediapipe.python"] = MagicMock()
    sys.modules["mediapipe.python.solutions"] = MagicMock()


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import connect_to_mongo, close_mongo_connection
from app.config import settings
from app.routes import auth, kyc, admin
import uvicorn

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    await connect_to_mongo()
    yield
    # Shutdown actions
    await close_mongo_connection()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan
)

# Robust CORS for React frontend (Allowing all for hackathon/dev, restrict in production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Route Imports
app.include_router(auth.router)
app.include_router(kyc.router)
app.include_router(admin.router)

@app.get("/")
async def root():
    return {
        "message": "Welcome to SurakshaKYC API",
        "docs": "/docs",
        "status": "Running"
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
