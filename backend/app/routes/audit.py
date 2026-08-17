from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/audit", tags=["Audit"])


@router.get("/logs")
def list_audit_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    module: Optional[str] = Query(None),
    risk_level: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    user_id: Optional[int] = Query(None),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    service = AuditService(db)
    skip = (page - 1) * page_size
    items, total = service.query_logs(
        skip=skip, limit=page_size,
        module=module, risk_level=risk_level,
        status_filter=status, user_id=user_id,
        start_date=start_date, end_date=end_date,
    )
    total_pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": [item.to_dict() for item in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


@router.get("/risk-assessment")
def get_risk_assessment(db: Session = Depends(get_db)):
    service = AuditService(db)
    assessment = service.get_risk_assessment()
    return {"success": True, "message": "Risk assessment retrieved", "data": assessment}
