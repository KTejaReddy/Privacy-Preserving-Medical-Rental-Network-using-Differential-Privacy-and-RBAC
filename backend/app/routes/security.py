from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta

from app.core.database import get_db
from app.models.audit_log import AuditLog, RiskLevel
from app.models.user import User
from app.models.equipment import Equipment
from app.models.rental import Rental
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/security", tags=["Security"])


@router.get("/dashboard")
def get_security_dashboard(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    last_24h = now - timedelta(hours=24)

    total_users = db.query(User).count()
    active_rentals = db.query(Rental).filter(Rental.status == "ACTIVE").count()
    total_equipment = db.query(Equipment).count()

    recent_logs = db.query(AuditLog).filter(AuditLog.timestamp >= last_24h).count()
    critical_events = db.query(AuditLog).filter(
        AuditLog.timestamp >= last_24h,
        AuditLog.risk_level == RiskLevel.CRITICAL,
    ).count()
    high_risk = db.query(AuditLog).filter(
        AuditLog.timestamp >= last_24h,
        AuditLog.risk_level == RiskLevel.HIGH,
    ).count()

    login_attempts = db.query(AuditLog).filter(
        AuditLog.timestamp >= last_24h,
        AuditLog.action.ilike("%login%"),
    ).count()

    failed_actions = db.query(AuditLog).filter(
        AuditLog.timestamp >= last_24h,
        AuditLog.status == "FAILURE",
    ).count()

    return {
        "success": True,
        "message": "Security dashboard data",
        "data": {
            "overview": {
                "total_users": total_users,
                "active_rentals": active_rentals,
                "total_equipment": total_equipment,
                "recent_logs_24h": recent_logs,
            },
            "threats": {
                "critical_events_24h": critical_events,
                "high_risk_events_24h": high_risk,
                "login_attempts_24h": login_attempts,
                "failed_actions_24h": failed_actions,
            },
            "timestamp": now.isoformat(),
        },
    }


@router.get("/role-matrix")
def get_role_matrix():
    matrix = {
        "SUPER_ADMIN": {
            "permissions": ["*"],
            "description": "Full system access with all privileges",
            "level": 7,
        },
        "ADMIN": {
            "permissions": ["read", "write", "delete", "manage_users", "manage_equipment", "view_analytics", "view_audit_logs"],
            "description": "Administrative access with user management",
            "level": 6,
        },
        "HOSPITAL": {
            "permissions": ["read", "create_rentals", "manage_equipment", "view_maintenance"],
            "description": "Hospital staff with equipment management",
            "level": 5,
        },
        "VENDOR": {
            "permissions": ["read", "manage_equipment", "view_maintenance", "schedule_maintenance"],
            "description": "Equipment vendor with maintenance scheduling",
            "level": 4,
        },
        "STAFF": {
            "permissions": ["read", "create_rentals", "view_equipment"],
            "description": "General staff with basic operations",
            "level": 3,
        },
        "AUDITOR": {
            "permissions": ["read", "view_audit_logs", "view_analytics", "view_security"],
            "description": "Read-only access with audit capabilities",
            "level": 2,
        },
        "PATIENT": {
            "permissions": ["read", "create_rentals", "view_own_rentals"],
            "description": "Patient with rental capabilities",
            "level": 1,
        },
    }
    return {"success": True, "message": "Role matrix retrieved", "data": matrix}


@router.get("/score")
def get_security_score(db: Session = Depends(get_db)):
    service = AuditService(db)
    assessment = service.get_risk_assessment()
    now = datetime.now(timezone.utc)

    users = db.query(User).count()
    active_sessions = db.query(AuditLog).filter(
        AuditLog.timestamp >= now - timedelta(hours=1),
        AuditLog.status == "SUCCESS",
    ).count()

    score = assessment["security_score"]
    if users > 0:
        score = min(100, score + 5)
    if active_sessions > 0:
        score = min(100, score + 3)

    return {
        "success": True,
        "message": "Security score calculated",
        "data": {
            "overall_score": score,
            "risk_level": assessment["risk_level"],
            "risk_distribution": assessment["risk_distribution"],
            "active_users": users,
            "active_sessions_1h": active_sessions,
            "timestamp": now.isoformat(),
            "factors": {
                "user_management": min(100, users * 10),
                "audit_coverage": score,
                "threat_level": 100 - score,
            },
        },
    }
