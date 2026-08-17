from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import json

from app.core.database import get_db, engine, Base
from app.seed import seed_database
from app.models.user import User
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/developer", tags=["Developer"])


@router.post("/reset-database")
def reset_database(db: Session = Depends(get_db)):
    audit = AuditService(db)
    try:
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)
        seed_database(db)
        audit.create_log(
            module="DEVELOPER", action="RESET_DATABASE",
            description="Database reset and re-seeded successfully",
            risk_level="CRITICAL", status="SUCCESS",
        )
        return {"success": True, "message": "Database reset and re-seeded successfully"}
    except Exception as e:
        return {"success": False, "message": f"Failed to reset database: {str(e)}"}


@router.post("/seed-data")
def generate_seed_data(db: Session = Depends(get_db)):
    audit = AuditService(db)
    try:
        count = db.query(User).count()
        if count > 0:
            return {"success": True, "message": f"Database already has {count} users. Use reset-database to regenerate."}
        seed_database(db)
        audit.create_log(
            module="DEVELOPER", action="SEED_DATA",
            description="Demo data generated successfully",
            risk_level="MEDIUM", status="SUCCESS",
        )
        return {"success": True, "message": "Demo data generated successfully"}
    except Exception as e:
        return {"success": False, "message": f"Failed to generate seed data: {str(e)}"}


@router.get("/export")
def export_data(db: Session = Depends(get_db)):
    audit = AuditService(db)
    try:
        from app.models.user import User
        from app.models.equipment import Equipment
        from app.models.rental import Rental
        from app.models.maintenance import Maintenance
        from app.models.audit_log import AuditLog
        from app.models.notification import Notification
        from app.models.payment import Payment

        data = {
            "users": [u.to_dict() for u in db.query(User).all()],
            "equipment": [e.to_dict() for e in db.query(Equipment).all()],
            "rentals": [r.to_dict() for r in db.query(Rental).all()],
            "maintenance": [m.to_dict() for m in db.query(Maintenance).all()],
            "audit_logs": [a.to_dict() for a in db.query(AuditLog).all()],
            "notifications": [n.to_dict() for n in db.query(Notification).all()],
            "payments": [p.to_dict() for p in db.query(Payment).all()],
        }
        audit.create_log(
            module="DEVELOPER", action="EXPORT_DATA",
            description="Database exported successfully",
            risk_level="HIGH", status="SUCCESS",
        )
        return {"success": True, "message": "Data exported", "data": data}
    except Exception as e:
        return {"success": False, "message": str(e)}


@router.post("/import")
def import_data(data: dict, db: Session = Depends(get_db)):
    audit = AuditService(db)
    try:
        from app.models.user import User
        from app.models.equipment import Equipment
        from app.models.rental import Rental
        from app.models.maintenance import Maintenance
        from app.models.audit_log import AuditLog
        from app.models.notification import Notification
        from app.models.payment import Payment

        model_map = {
            "users": User,
            "equipment": Equipment,
            "rentals": Rental,
            "maintenance": Maintenance,
            "audit_logs": AuditLog,
            "notifications": Notification,
            "payments": Payment,
        }

        for key, model_class in model_map.items():
            if key in data and isinstance(data[key], list):
                for item_data in data[key]:
                    if "id" in item_data:
                        del item_data["id"]
                    if "created_at" in item_data:
                        del item_data["created_at"]
                    if "updated_at" in item_data:
                        del item_data["updated_at"]
                    if "timestamp" in item_data:
                        del item_data["timestamp"]
                    obj = model_class(**item_data)
                    db.add(obj)
                db.commit()

        audit.create_log(
            module="DEVELOPER", action="IMPORT_DATA",
            description="Data imported successfully",
            risk_level="HIGH", status="SUCCESS",
        )
        return {"success": True, "message": "Data imported successfully"}
    except Exception as e:
        db.rollback()
        return {"success": False, "message": str(e)}
