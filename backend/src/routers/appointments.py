from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from backend.src.dependencies import get_db_session, require_role
from backend.src.services.appointment_service import create_appointment, get_upcoming_appointments, update_appointment_status, get_appointments_by_date_range
from backend.src.models import AppointmentStatus
from backend.src.schemas import (
    AppointmentCreate, AppointmentUpdate, AppointmentResponse, AppointmentStatus as AppointmentStatusSchema
)
from backend.src.models import UserRole
from fastapi.security import OAuth2PasswordBearer
from fastapi.encoders import jsonable_encoder

router = APIRouter(prefix="/api/v1/appointments", tags=["appointments"])


@router.get("/upcoming", response_model=List[AppointmentResponse])
async def read_upcoming_appointments(db: AsyncSession = Depends(get_db_session)):
    appointments = await get_upcoming_appointments(db)
    return appointments


@router.get("", response_model=List[AppointmentResponse])
async def read_appointments(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    status: Optional[AppointmentStatusSchema] = Query(None),
    from_date: Optional[str] = Query(None),
    to_date: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db_session),
):
    # Parse dates if provided
    from datetime import datetime
    from_date_dt = datetime.fromisoformat(from_date) if from_date else None
    to_date_dt = datetime.fromisoformat(to_date) if to_date else None

    appointments = await get_appointments_by_date_range(db, status, from_date_dt, to_date_dt, page, page_size)
    return appointments


@router.post("", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
async def create_appointment_endpoint(data: AppointmentCreate, db: AsyncSession = Depends(get_db_session)):
    appointment_data = data.dict()
    appointment = await create_appointment(db, appointment_data)
    return appointment


@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(appointment_id: str, db: AsyncSession = Depends(get_db_session)):
    from sqlalchemy.future import select
    result = await db.execute(select(Appointment).where(Appointment.appointment_id == appointment_id))
    appointment = result.scalar_one_or_none()
    if appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment


@router.put("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: str,
    data: AppointmentUpdate,
    db: AsyncSession = Depends(get_db_session),
):
    from sqlalchemy.future import select
    result = await db.execute(select(Appointment).where(Appointment.appointment_id == appointment_id))
    appointment = result.scalar_one_or_none()
    if appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(appointment, field, value)
    appointment.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(appointment)
    return appointment


@router.delete("/{appointment_id}")
async def delete_appointment(appointment_id: str, db: AsyncSession = Depends(get_db_session)):
    from sqlalchemy.future import select, delete
    result = await db.execute(select(Appointment).where(Appointment.appointment_id == appointment_id))
    appointment = result.scalar_one_or_none()
    if appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")
    await db.execute(delete(Appointment).where(Appointment.appointment_id == appointment_id))
    await db.commit()
    return {"success": True}


@router.put("/{appointment_id}/status", response_model=AppointmentResponse)
async def update_status(
    appointment_id: str,
    status: AppointmentStatusSchema = Query(...),
    db: AsyncSession = Depends(get_db_session),
):
    appointment = await update_appointment_status(db, appointment_id, status)
    if appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment

