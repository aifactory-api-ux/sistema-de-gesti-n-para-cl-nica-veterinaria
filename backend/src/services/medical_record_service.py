from datetime import datetime
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update, delete
from backend.src.models import MedicalRecord


async def create_medical_record(db: AsyncSession, record_data: dict) -> MedicalRecord:
    new_record = MedicalRecord(
        pet_id=record_data['pet_id'],
        veterinarian_id=record_data['veterinarian_id'],
        record_type=record_data['record_type'],
        description=record_data['description'],
        notes=record_data.get('notes')
    )
    db.add(new_record)
    await db.commit()
    await db.refresh(new_record)
    return new_record


async def get_medical_records_by_pet(db: AsyncSession, pet_id: str, page: int, page_size: int) -> List[MedicalRecord]:
    stmt = select(MedicalRecord).where(MedicalRecord.pet_id == pet_id).order_by(MedicalRecord.record_date.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(stmt)
    return result.scalars().all()


async def get_medical_records_by_veterinarian(db: AsyncSession, veterinarian_id: str) -> List[MedicalRecord]:
    stmt = select(MedicalRecord).where(MedicalRecord.veterinarian_id == veterinarian_id).order_by(MedicalRecord.record_date.desc())
    result = await db.execute(stmt)
    return result.scalars().all()

