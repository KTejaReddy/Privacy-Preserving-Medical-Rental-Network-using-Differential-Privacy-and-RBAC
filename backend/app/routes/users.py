from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.schemas.user import SwitchRoleRequest, UserResponse
from app.services.base import BaseService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/users", tags=["Users"])

_current_user_id = 1


def _get_current_user(db: Session):
    user = db.query(User).filter(User.id == _current_user_id).first()
    if not user:
        user = db.query(User).first()
    return user


@router.get("")
def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    role: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    service = BaseService(User, db)
    skip = (page - 1) * page_size
    filters = {}
    if role:
        filters["role"] = role
    items, total = service.get_all(skip, page_size, "full_name", "asc", filters)
    total_pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [item.to_dict() for item in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/me")
def get_current_user(db: Session = Depends(get_db)):
    user = _get_current_user(db)
    if not user:
        return {"success": False, "message": "No users found"}
    permissions = {
        "SUPER_ADMIN": ["*"],
        "ADMIN": ["read", "write", "delete", "manage_users"],
        "HOSPITAL": ["read", "create_rentals", "manage_equipment"],
        "VENDOR": ["read", "manage_equipment", "view_maintenance"],
        "STAFF": ["read", "create_rentals"],
        "AUDITOR": ["read", "view_audit_logs", "view_analytics"],
        "PATIENT": ["read", "create_rentals"],
    }
    return {
        "success": True,
        "message": "Current user retrieved",
        "data": {
            **user.to_dict(),
            "permissions": permissions.get(user.role.value, ["read"]),
        },
    }


@router.get("/{user_id}")
def get_user(user_id: int, db: Session = Depends(get_db)):
    service = BaseService(User, db)
    user = service.get(user_id)
    if not user:
        return {"success": False, "message": "User not found"}
    return {"success": True, "message": "User retrieved", "data": user.to_dict()}


@router.post("/switch-role")
def switch_role(data: SwitchRoleRequest, db: Session = Depends(get_db)):
    global _current_user_id
    audit = AuditService(db)
    user = _get_current_user(db)
    if not user:
        return {"success": False, "message": "No users found"}
    valid_roles = ["PATIENT", "VENDOR", "HOSPITAL", "STAFF", "AUDITOR", "ADMIN", "SUPER_ADMIN"]
    if data.role not in valid_roles:
        return {"success": False, "message": f"Invalid role. Valid roles: {', '.join(valid_roles)}"}
    target = db.query(User).filter(User.role == data.role).first()
    if not target:
        return {"success": False, "message": f"No user found with role {data.role}"}
    _current_user_id = target.id
    audit.create_log(
        user_id=target.id, username=target.username, role=data.role,
        module="USER", action="SWITCH_ROLE",
        description=f"Switched to role: {data.role}",
        risk_level="MEDIUM", status="SUCCESS",
    )
    return {
        "success": True,
        "message": f"Switched to {data.role} role",
        "data": target.to_dict(),
    }
