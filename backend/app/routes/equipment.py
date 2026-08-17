from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.equipment import Equipment
from app.schemas.equipment import EquipmentCreate, EquipmentUpdate, EquipmentResponse, EquipmentListResponse
from app.schemas.common import APIResponse
from app.services.base import BaseService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/equipment", tags=["Equipment"])


@router.get("")
def list_equipment(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    sort_by: Optional[str] = Query(None),
    sort_order: str = Query("asc"),
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    service = BaseService(Equipment, db)
    skip = (page - 1) * page_size
    filters = {}
    if status:
        filters["status"] = status
    if category:
        filters["category"] = category
    if search:
        items, total = service.search("name", search, skip, page_size)
    else:
        items, total = service.get_all(skip, page_size, sort_by, sort_order, filters)

    total_pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [item.to_dict() for item in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/{equipment_id}")
def get_equipment(equipment_id: int, db: Session = Depends(get_db)):
    service = BaseService(Equipment, db)
    item = service.get(equipment_id)
    if not item:
        return {"success": False, "message": "Equipment not found"}
    return {"success": True, "message": "Equipment retrieved", "data": item.to_dict()}


@router.post("")
def create_equipment(data: EquipmentCreate, db: Session = Depends(get_db)):
    service = BaseService(Equipment, db)
    audit = AuditService(db)
    try:
        item = service.create(data.model_dump())
        audit.create_log(
            module="EQUIPMENT", action="CREATE",
            description=f"Created equipment: {item.name}",
            risk_level="LOW", status="SUCCESS",
        )
        return {"success": True, "message": "Equipment created", "data": item.to_dict()}
    except Exception as e:
        return {"success": False, "message": str(e)}


@router.put("/{equipment_id}")
def update_equipment(equipment_id: int, data: EquipmentUpdate, db: Session = Depends(get_db)):
    service = BaseService(Equipment, db)
    audit = AuditService(db)
    item = service.update(equipment_id, data.model_dump(exclude_none=True))
    if not item:
        return {"success": False, "message": "Equipment not found"}
    audit.create_log(
        module="EQUIPMENT", action="UPDATE",
        description=f"Updated equipment: {item.name}",
        risk_level="LOW", status="SUCCESS",
    )
    return {"success": True, "message": "Equipment updated", "data": item.to_dict()}


@router.delete("/{equipment_id}")
def delete_equipment(equipment_id: int, db: Session = Depends(get_db)):
    service = BaseService(Equipment, db)
    audit = AuditService(db)
    item = service.get(equipment_id)
    if not item:
        return {"success": False, "message": "Equipment not found"}
    name = item.name
    service.delete(equipment_id)
    audit.create_log(
        module="EQUIPMENT", action="DELETE",
        description=f"Deleted equipment: {name}",
        risk_level="MEDIUM", status="SUCCESS",
    )
    return {"success": True, "message": "Equipment deleted"}
