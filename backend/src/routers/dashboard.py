from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from backend.src.dependencies import get_db_session
from backend.src.models import Pet, Appointment, AppointmentStatus, Notification, NotificationStatus

router = APIRouter(prefix="/api/v1/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db_session)):
    from datetime import datetime, timedelta

    now = datetime.utcnow()
    today_start = datetime(now.year, now.month, now.day)
    today_end = today_start + timedelta(days=1)
    week_end = today_start + timedelta(days=7)

    total_pets_q = await db.execute(select(func.count(Pet.pet_id)))
    total_pets = total_pets_q.scalar_one()

    appointments_today_q = await db.execute(
        select(func.count(Appointment.appointment_id)).where(
            Appointment.appointment_datetime >= today_start,
            Appointment.appointment_datetime < today_end
        )
    )
    appointments_today = appointments_today_q.scalar_one()

    upcoming_appointments_q = await db.execute(
        select(func.count(Appointment.appointment_id)).where(
            Appointment.appointment_datetime >= today_start,
            Appointment.appointment_datetime <= week_end,
            Appointment.status == AppointmentStatus.scheduled
        )
    )
    upcoming_appointments = upcoming_appointments_q.scalar_one()

    notifications_pending_q = await db.execute(
        select(func.count(Notification.notification_id)).where(
            Notification.status == NotificationStatus.pending
        )
    )
    notifications_pending = notifications_pending_q.scalar_one()

    return {
        "total_pets": total_pets,
        "appointments_today": appointments_today,
        "upcoming_appointments": upcoming_appointments,
        "notifications_pending": notifications_pending,
    }

