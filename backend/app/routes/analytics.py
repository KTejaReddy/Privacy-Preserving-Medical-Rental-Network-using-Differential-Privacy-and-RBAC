from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.analytics_service import AnalyticsService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/equipment")
def get_equipment_analytics(
    epsilon: float = Query(1.0, ge=0.01, le=100.0),
    db: Session = Depends(get_db),
):
    service = AnalyticsService(db)
    audit = AuditService(db)
    stats = service.get_equipment_stats(epsilon)
    audit.create_log(
        module="ANALYTICS", action="VIEW_EQUIPMENT_STATS",
        description=f"Viewed equipment analytics with epsilon={epsilon}",
        risk_level="LOW", status="SUCCESS",
    )
    return {"success": True, "message": "Equipment analytics retrieved", "data": stats}


@router.get("/rentals")
def get_rental_analytics(
    epsilon: float = Query(1.0, ge=0.01, le=100.0),
    db: Session = Depends(get_db),
):
    service = AnalyticsService(db)
    audit = AuditService(db)
    stats = service.get_rental_stats(epsilon)
    audit.create_log(
        module="ANALYTICS", action="VIEW_RENTAL_STATS",
        description=f"Viewed rental analytics with epsilon={epsilon}",
        risk_level="LOW", status="SUCCESS",
    )
    return {"success": True, "message": "Rental analytics retrieved", "data": stats}


@router.get("/revenue")
def get_revenue_analytics(
    epsilon: float = Query(1.0, ge=0.01, le=100.0),
    db: Session = Depends(get_db),
):
    service = AnalyticsService(db)
    audit = AuditService(db)
    stats = service.get_revenue_stats(epsilon)
    audit.create_log(
        module="ANALYTICS", action="VIEW_REVENUE_STATS",
        description=f"Viewed revenue analytics with epsilon={epsilon}",
        risk_level="HIGH", status="SUCCESS",
    )
    return {"success": True, "message": "Revenue analytics retrieved", "data": stats}
