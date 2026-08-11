from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from backend.src.dependencies import get_db_session
from backend.src.services.notification_service import (
    get_pending_notifications,
    get_notification_history,
    schedule_notification,
    send_test_email_notification
)
from backend.src.schemas import NotificationResponse, NotificationCreate, SendTestNotificationRequest

router = APIRouter(prefix="/api/v1/notifications", tags=["notifications"])


@router.get("", response_model=List[NotificationResponse])
async def list_notifications(
    status: Optional[str] = None,
    notification_type: Optional[str] = None,
    db: AsyncSession = Depends(get_db_session),
):
    notifications = await get_notification_history(db, status, notification_type)
    return notifications


@router.get("/pending", response_model=List[NotificationResponse])
async def list_pending_notifications(db: AsyncSession = Depends(get_db_session)):
    notifications = await get_pending_notifications(db)
    return notifications


@router.post("/send-test", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
async def send_test_notification(req: SendTestNotificationRequest, db: AsyncSession = Depends(get_db_session)):
    notification = await send_test_email_notification(db, req.owner_id, req.message)
    if not notification:
        raise HTTPException(status_code=500, detail="Error sending test email")
    return notification
