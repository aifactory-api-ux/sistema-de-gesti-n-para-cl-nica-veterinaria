import logging
from datetime import datetime, timedelta
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.ext.asyncio import AsyncSession
from backend.src.database import SessionLocal
from backend.src.services.notification_service import get_pending_notifications, mark_as_sent, mark_as_failed
from backend.src.services.email_service import compose_appointment_reminder_email, send_email_via_sendgrid
from backend.src.models import NotificationStatus

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


async def send_reminder_notifications():
    async with SessionLocal() as db:
        notifications = await get_pending_notifications(db)

        for notification in notifications:
            try:
                if notification.notification_type == "appointment_reminder":
                    owner_name = notification.owner.name
                    pet_name = notification.pet.name
                    appointment_datetime = notification.scheduled_datetime.strftime("%Y-%m-%d %H:%M")
                    email_content = await compose_appointment_reminder_email(owner_name, pet_name, appointment_datetime)

                    await send_email_via_sendgrid(
                        to_email=notification.owner.email,
                        subject="Recordatorio de cita próximo",
                        content=email_content
                    )

                    await mark_as_sent(db, notification.notification_id)
                else:
                    # We could support other notification types here
                    await mark_as_failed(db, notification.notification_id)
            except Exception as e:
                logger.error(f"Error sending notification {notification.notification_id}: {e}")
                await mark_as_failed(db, notification.notification_id)


def start_scheduler():
    # Schedule job to run daily at 8:00 AM
    trigger = CronTrigger(hour=8, minute=0)
    scheduler.add_job(send_reminder_notifications, trigger, id="send_reminder_notifications", replace_existing=True)
    scheduler.start()
