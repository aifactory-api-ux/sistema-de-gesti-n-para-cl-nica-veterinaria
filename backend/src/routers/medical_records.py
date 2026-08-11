from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from backend.src.dependencies import get_db_session, require_role
from backend.src.services.medical_record_service import create_medical_record, get_medical_records_by_pet
from backend.src.models import MedicalRecord
from backend.src.schemas import MedicalRecordCreate, MedicalRecordResponse, MedicalRecordUpdate

router = APIRouter(prefix="/api/v1/medical-records", tags=["medical-records"])


@router.get("/{record_id}", response_model=MedicalRecordResponse)
async def get_medical_record(record_id: str, db: AsyncSession = Depends(get_db_session)):
    from sqlalchemy.future import select
    result = await db.execute(select(MedicalRecord).where(MedicalRecord.record_id == record_id))
    record = result.scalar_one_or_none()
    if record is None:
        raise HTTPException(status_code=404, detail="Medical record not found")
    return record


@router.put("/{record_id}", response_model=MedicalRecordResponse)
async def update_medical_record(
    record_id: str,
    data: MedicalRecordUpdate,
    db: AsyncSession = Depends(get_db_session),
):
    from sqlalchemy.future import select
    result = await db.execute(select(MedicalRecord).where(MedicalRecord.record_id == record_id))
    record = result.scalar_one_or_none()
    if record is None:
        raise HTTPException(status_code=404, detail="Medical record not found")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)
    from datetime import datetime
    record.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(record)
    return record


@router.delete("/{record_id}")
async def delete_medical_record(record_id: str, db: AsyncSession = Depends(get_db_session)):
    from sqlalchemy.future import select, delete
    result = await db.execute(select(MedicalRecord).where(MedicalRecord.record_id == record_id))
    record = result.scalar_one_or_none()
    if record is None:
        raise HTTPException(status_code=404, detail="Medical record not found")
    await db.execute(delete(MedicalRecord).where(MedicalRecord.record_id == record_id))
    await db.commit()
    return {"success": True}


@router.get("/pet/{pet_id}", response_model=List[MedicalRecordResponse])
async def get_medical_records_for_pet(
    pet_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db_session),
):
    records = await get_medical_records_by_pet(db, pet_id, page, page_size)
    return records


@router.post("/pet/{pet_id}", response_model=MedicalRecordResponse, status_code=status.HTTP_201_CREATED)
async def add_medical_record_for_pet(
    pet_id: str,
    data: MedicalRecordCreate,
    db: AsyncSession = Depends(get_db_session),
):
    record_data = data.dict(exclude={'pet_id'})
    record_data['pet_id'] = pet_id
    record = await create_medical_record(db, record_data)
    return record

