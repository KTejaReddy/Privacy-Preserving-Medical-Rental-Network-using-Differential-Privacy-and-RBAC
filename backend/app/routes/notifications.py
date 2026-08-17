from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.notification import Notification
from app.services.base import BaseService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("")
def list_notifications(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user_id: Optional[int] = Query(None),
    type: Optional[str] = Query(None, alias="type"),
    is_read: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    service = BaseService(Notification, db)
    skip = (page - 1) * page_size
    filters = {}
    if user_id is not None:
        filters["user_id"] = user_id
    if type:
        filters["type"] = type
    if is_read is not None:
        filters["is_read"] = is_read
    items, total = service.get_all(skip, page_size, "created_at", "desc", filters)
    total_pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [item.to_dict() for item in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/{notification_id}")
def get_notification(notification_id: int, db: Session = Depends(get_db)):
    service = BaseService(Notification, db)
    item = service.get(notification_id)
    if not item:
        return {"success": False, "message": "Notification not found"}
    return {"success": True, "message": "Notification retrieved", "data": item.to_dict()}


@router.put("/{notification_id}/read")
def mark_as_read(notification_id: int, db: Session = Depends(get_db)):
    service = BaseService(Notification, db)
    item = service.update(notification_id, {"is_read": True})
    if not item:
        return {"success": False, "message": "Notification not found"}
    return {"success": True, "message": "Notification marked as read", "data": item.to_dict()}


@router.post("")
def create_notification(
    user_id: int = Query(...),
    title: str = Query(...),
    message: Optional[str] = Query(None),
    type: str = Query("SYSTEM"),
    db: Session = Depends(get_db),
):
    service = BaseService(Notification, db)
    notification = service.create({
        "user_id": user_id,
        "title": title,
        "message": message,
        "type": type,
        "is_read": False,
    })
    return {"success": True, "message": "Notification created", "data": notification.to_dict()}


@router.delete("/{notification_id}")
def delete_notification(notification_id: int, db: Session = Depends(get_db)):
    service = BaseService(Notification, db)
    if not service.delete(notification_id):
        return {"success": False, "message": "Notification not found"}
    return {"success": True, "message": "Notification deleted"}
