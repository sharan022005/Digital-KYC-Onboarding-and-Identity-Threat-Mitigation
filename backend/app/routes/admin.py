import math
from fastapi import APIRouter, Depends, HTTPException
from app.utils.security import get_admin_user
from app.database import get_database

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

@router.get("/all-records")
async def get_all_records(
    skip: int = 0, limit: int = 50,
    current_admin: dict = Depends(get_admin_user)
):
    db = get_database()
    cursor = db["kyc_records"].find().sort("created_at", -1).skip(skip).limit(limit)
    records = await cursor.to_list(length=limit)
    
    # Simple objectID string conversion
    for rec in records:
        rec["_id"] = str(rec["_id"])
        
    return {"records": records}

@router.get("/stats")
async def get_dashboard_stats(current_admin: dict = Depends(get_admin_user)):
    db = get_database()
    
    total = await db["kyc_records"].count_documents({})
    approved = await db["kyc_records"].count_documents({"status": "Approved"})
    rejected = await db["kyc_records"].count_documents({"status": "Rejected"})
    flagged = await db["kyc_records"].count_documents({"risk_category": "High Risk"})
    
    return {
        "total_verifications": total,
        "approved": approved,
        "rejected": rejected,
        "flagged": flagged
    }

@router.put("/approve/{kyc_id}")
async def approve_record(kyc_id: str, current_admin: dict = Depends(get_admin_user)):
    db = get_database()
    result = await db["kyc_records"].update_one(
        {"id": kyc_id},
        {"$set": {"status": "Approved"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Record not found")
        
    return {"message": f"Record {kyc_id} approved."}

@router.put("/reject/{kyc_id}")
async def reject_record(kyc_id: str, current_admin: dict = Depends(get_admin_user)):
    db = get_database()
    result = await db["kyc_records"].update_one(
        {"id": kyc_id},
        {"$set": {"status": "Rejected"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Record not found")
        
    return {"message": f"Record {kyc_id} rejected."}
