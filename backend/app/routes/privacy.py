from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.services.differential_privacy import (
    add_laplace_noise, calculate_privacy_budget,
    validate_epsilon,
)
from app.services.audit_service import AuditService

router = APIRouter(prefix="/api/privacy", tags=["Privacy"])


@router.post("/lab")
def privacy_lab(
    value: float = Query(..., description="Original value to protect"),
    epsilon: float = Query(1.0, ge=0.01, le=100.0, description="Privacy parameter (lower = more privacy)"),
    sensitivity: float = Query(1.0, ge=0.0, description="Sensitivity of the query"),
    db: Session = Depends(get_db),
):
    validated_eps = validate_epsilon(epsilon)
    noise = add_laplace_noise(0, validated_eps, sensitivity)
    protected = value + noise
    budget = calculate_privacy_budget(validated_eps, settings.PRIVACY_DEFAULT_DELTA)

    is_private = validated_eps <= settings.PRIVACY_DEFAULT_EPSILON

    audit = AuditService(db)
    audit.create_log(
        module="PRIVACY", action="LAB_SIMULATION",
        description=f"Privacy lab: epsilon={validated_eps}, sensitivity={sensitivity}",
        risk_level="LOW", status="SUCCESS",
    )

    return {
        "success": True,
        "message": "Privacy lab simulation completed",
        "data": {
            "original_value": value,
            "noise_added": round(noise, 4),
            "protected_value": round(protected, 4),
            "epsilon": validated_eps,
            "sensitivity": sensitivity,
            "privacy_budget_used": round(budget, 6),
            "is_private": is_private,
        },
    }


@router.get("/settings")
def get_privacy_settings():
    return {
        "success": True,
        "message": "Privacy settings retrieved",
        "data": {
            "default_epsilon": settings.PRIVACY_DEFAULT_EPSILON,
            "default_delta": settings.PRIVACY_DEFAULT_DELTA,
            "default_sensitivity": settings.PRIVACY_SENSITIVITY,
            "mechanism": "Laplace",
            "composition": "Sequential",
            "demo_mode": settings.DEMO_MODE,
        },
    }
