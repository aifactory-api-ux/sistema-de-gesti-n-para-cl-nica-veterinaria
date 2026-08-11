from datetime import datetime, timedelta
from typing import List, Optional
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from backend.src.models import Notification, NotificationStatus, NotificationType
from backend.src.services.email_service import send_email_via_sendgrid
from backend.src.schemas import NotificationCreate


async def schedule_notification(db: AsyncSession, notification_data: NotificationCreate) -> Notification:
    """Create and save a notification to be sent later."""
    new_notification = Notification(
        pet_id=notification_data.pet_id,
        owner_id=notification_data.owner_id,
        notification_type=NotificationType(notification_data.notification_type),
        scheduled_datetime=notification_data.scheduled_datetime,
        message=notification_data.message,
        status=NotificationStatus.PENDING
    )
    db.add(new_notification)
    await db.commit()
    await db.refresh(new_notification)
    return new_notification


async def get_pending_notifications(db: AsyncSession) -> List[Notification]:
    query = select(Notification).where(Notification.status == NotificationStatus.PENDING)
    result = await db.execute(query)
    notifications = result.scalars().all()
    return notifications


async def get_notification_history(db: AsyncSession, status: Optional[str], notification_type: Optional[str]) -> List[Notification]:
    query = select(Notification)
    if status:
        query = query.where(Notification.status == NotificationStatus(status))
    if notification_type:
        query = query.where(Notification.notification_type == NotificationType(notification_type))
    result = await db.execute(query)
    notifications = result.scalars().all()
    return notifications


async def mark_as_sent(db: AsyncSession, notification_id: str) -> Notification:
    query = select(Notification).where(Notification.notification_id == notification_id)
    result = await db.execute(query)
    notification = result.scalar_one_or_none()
    if notification is None:
        raise ValueError(f"Notification with ID {notification_id} not found")
    notification.status = NotificationStatus.SENT
    notification.sent_datetime = datetime.utcnow()
    await db.commit()
    await db.refresh(notification)
    return notification


async def mark_as_failed(db: AsyncSession, notification_id: str) -> Notification:
    query = select(Notification).where(Notification.notification_id == notification_id)
    result = await db.execute(query)
    notification = result.scalar_one_or_none()
    if notification is None:
        raise ValueError(f"Notification with ID {notification_id} not found")
    notification.status = NotificationStatus.FAILED
    notification.sent_datetime = datetime.utcnow()
    await db.commit()
    await db.refresh(notification)
    return notification


async def send_test_email_notification(db: AsyncSession, owner_id: str, message: str) -> Optional[Notification]:
    # For a test email, send immediately without scheduling
    from backend.src.models import Owner, Pet
    from datetime import datetime

    # Retrieve owner
    query_owner = select(Owner).where(Owner.owner_id == owner_id)
    result_owner = await db.execute(query_owner)
    owner = result_owner.scalar_one_or_none()
    if owner is None:
        return None

    # Try to get one pet of the owner to associate (optional)
    query_pet = select(Pet).where(Pet.owner_id == owner_id)
    result_pet = await db.execute(query_pet)
    pet = result_pet.scalars().first()

    # Compose email content
    email_content = f"Mensaje de prueba: {message}"

    # Send email via SendGrid
    from backend.src.services.email_service import send_email_via_sendgrid
    await send_email_via_sendgrid(to_email=owner.email, subject="Prueba de notificación", content=email_content)

    # Create and save notification record
    from backend.src.models import Notification, NotificationStatus, NotificationType
    new_notification = Notification(
        pet_id=pet.pet_id if pet else None,
        owner_id=owner.owner_id,
        notification_type=NotificationType.general,
        scheduled_datetime=datetime.utcnow(),
        sent_datetime=datetime.utcnow(),
        status=NotificationStatus.sent,
        message=message,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(new_notification)
    await db.commit()
    await db.refresh(new_notification)

    return new_notification

    # Compose notification
    import uuid
    notification = Notification(
        notification_id=str(uuid.uuid4()),
        pet_id="00000000-0000-0000-0000-000000000000",  # dummy pet ID
        owner_id=owner_id,
        notification_type=NotificationType.GENERAL,
        scheduled_datetime=datetime.utcnow(),
        message=message,
        status=NotificationStatus.SENT,
        sent_datetime=datetime.utcnow()
    )

    try:
        # send the email via email service
        await send_email_via_sendgrid(
            to_email=owner.email,
            subject="Test Email Notification",
            content=message
        )
    except Exception as e:
        # mark failed
        await mark_as_failed(db, notification.notification_id)
        return None

    db.add(notification)
    await db.commit()
    await db.refresh(notification)
    return notification
