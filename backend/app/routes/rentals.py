from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.rental import Rental
from app.schemas.rental import RentalCreate, RentalUpdate
from app.services.base import BaseService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/rentals", tags=["Rentals"])


@router.get("")
def list_rentals(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    equipment_id: Optional[int] = Query(None),
    patient_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    service = BaseService(Rental, db)
    skip = (page - 1) * page_size
    filters = {}
    if status:
        filters["status"] = status
    if equipment_id is not None:
        filters["equipment_id"] = equipment_id
    if patient_id is not None:
        filters["patient_id"] = patient_id
    items, total = service.get_all(skip, page_size, "created_at", "desc", filters)
    total_pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [item.to_dict() for item in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/{rental_id}")
def get_rental(rental_id: int, db: Session = Depends(get_db)):
    service = BaseService(Rental, db)
    item = service.get(rental_id)
    if not item:
        return {"success": False, "message": "Rental not found"}
    return {"success": True, "message": "Rental retrieved", "data": item.to_dict()}


@router.post("")
def create_rental(data: RentalCreate, db: Session = Depends(get_db)):
    service = BaseService(Rental, db)
    audit = AuditService(db)
    from datetime import datetime
    try:
        rental_data = data.model_dump()
        rental_data["start_date"] = datetime.fromisoformat(rental_data["start_date"])
        rental_data["end_date"] = datetime.fromisoformat(rental_data["end_date"])
        item = service.create(rental_data)
        audit.create_log(
            module="RENTAL", action="CREATE",
            description=f"Created rental #{item.id} for equipment #{item.equipment_id}",
            risk_level="LOW", status="SUCCESS",
        )
        return {"success": True, "message": "Rental created", "data": item.to_dict()}
    except Exception as e:
        return {"success": False, "message": str(e)}


@router.put("/{rental_id}")
def update_rental(rental_id: int, data: RentalUpdate, db: Session = Depends(get_db)):
    service = BaseService(Rental, db)
    audit = AuditService(db)
    update_data = data.model_dump(exclude_none=True)
    if "start_date" in update_data and update_data["start_date"]:
        from datetime import datetime
        update_data["start_date"] = datetime.fromisoformat(update_data["start_date"])
    if "end_date" in update_data and update_data["end_date"]:
        from datetime import datetime
        update_data["end_date"] = datetime.fromisoformat(update_data["end_date"])
    if "actual_return_date" in update_data and update_data["actual_return_date"]:
        from datetime import datetime
        update_data["actual_return_date"] = datetime.fromisoformat(update_data["actual_return_date"])
    item = service.update(rental_id, update_data)
    if not item:
        return {"success": False, "message": "Rental not found"}
    audit.create_log(
        module="RENTAL", action="UPDATE",
        description=f"Updated rental #{rental_id}",
        risk_level="LOW", status="SUCCESS",
    )
    return {"success": True, "message": "Rental updated", "data": item.to_dict()}


@router.delete("/{rental_id}")
def delete_rental(rental_id: int, db: Session = Depends(get_db)):
    service = BaseService(Rental, db)
    audit = AuditService(db)
    if not service.delete(rental_id):
        return {"success": False, "message": "Rental not found"}
    audit.create_log(
        module="RENTAL", action="DELETE",
        description=f"Deleted rental #{rental_id}",
        risk_level="MEDIUM", status="SUCCESS",
    )
    return {"success": True, "message": "Rental deleted"}
