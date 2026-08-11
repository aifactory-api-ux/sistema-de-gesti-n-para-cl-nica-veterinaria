from datetime import datetime, timedelta
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update, delete, and_, or_
from backend.src.models import Appointment, AppointmentStatus, Pet, Owner


async def create_appointment(db: AsyncSession, appointment_data: dict) -> Appointment:
    new_appt = Appointment(
        pet_id=appointment_data['pet_id'],
        owner_id=appointment_data['owner_id'],
        appointment_datetime=appointment_data['appointment_datetime'],
        reason=appointment_data['reason'],
        notes=appointment_data.get('notes'),
        status=AppointmentStatus.scheduled,
    )
    db.add(new_appt)
    await db.commit()
    await db.refresh(new_appt)
    return new_appt


async def get_upcoming_appointments(db: AsyncSession, days: int = 7) -> List[Appointment]:
    now = datetime.utcnow()
    future_date = now + timedelta(days=days)
    stmt = select(Appointment).where(
        and_(
            Appointment.appointment_datetime >= now,
            Appointment.appointment_datetime <= future_date,
            Appointment.status == AppointmentStatus.scheduled
        )
    ).order_by(Appointment.appointment_datetime.asc())
    result = await db.execute(stmt)
    return result.scalars().all()


async def update_appointment_status(db: AsyncSession, appointment_id: str, new_status: AppointmentStatus) -> Optional[Appointment]:
    stmt = select(Appointment).where(Appointment.appointment_id == appointment_id)
    result = await db.execute(stmt)
    appt = result.scalar_one_or_none()
    if appt is None:
        return None
    appt.status = new_status
    appt.updated_at = datetime.utcnow()
    await db.commit()
    await db.refresh(appt)
    return appt


async def get_appointments_by_date_range(db: AsyncSession, status: Optional[AppointmentStatus], from_date: Optional[datetime], to_date: Optional[datetime], page: int, page_size: int) -> List[Appointment]:
    conditions = []
    if status:
        conditions.append(Appointment.status == status)
    if from_date:
        conditions.append(Appointment.appointment_datetime >= from_date)
    if to_date:
        conditions.append(Appointment.appointment_datetime <= to_date)

    stmt = select(Appointment)
    if conditions:
        stmt = stmt.where(and_(*conditions))

    stmt = stmt.order_by(Appointment.appointment_datetime.asc())

    # Pagination
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)

    result = await db.execute(stmt)
    return result.scalars().all()

