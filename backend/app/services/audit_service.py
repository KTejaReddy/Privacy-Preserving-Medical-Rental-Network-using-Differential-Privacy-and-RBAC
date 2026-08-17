from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.models.audit_log import AuditLog, RiskLevel, AuditStatus
from app.core.config import settings


class AuditService:
    def __init__(self, db: Session):
        self.db = db

    def create_log(
        self,
        user_id: Optional[int] = None,
        username: Optional[str] = None,
        role: Optional[str] = None,
        module: str = "SYSTEM",
        action: str = "UNKNOWN",
        description: Optional[str] = None,
        risk_level: str = "LOW",
        status: str = "SUCCESS",
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        device_type: Optional[str] = None,
        browser: Optional[str] = None,
    ) -> AuditLog:
        severity_map = {"LOW": 1, "MEDIUM": 3, "HIGH": 5, "CRITICAL": 10}
        severity = severity_map.get(risk_level, 1)

        log = AuditLog(
            timestamp=datetime.now(timezone.utc),
            user_id=user_id,
            username=username,
            role=role,
            module=module,
            action=action,
            description=description,
            risk_level=RiskLevel(risk_level),
            status=AuditStatus(status),
            ip_address=ip_address,
            user_agent=user_agent,
            device_type=device_type,
            browser=browser,
            severity=severity,
            created_at=datetime.now(timezone.utc),
        )
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log

    def query_logs(
        self,
        skip: int = 0,
        limit: int = 20,
        module: Optional[str] = None,
        risk_level: Optional[str] = None,
        status_filter: Optional[str] = None,
        user_id: Optional[int] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None,
    ) -> tuple[List[AuditLog], int]:
        query = self.db.query(AuditLog)

        if module:
            query = query.filter(AuditLog.module == module)
        if risk_level:
            query = query.filter(AuditLog.risk_level == RiskLevel(risk_level))
        if status_filter:
            query = query.filter(AuditLog.status == AuditStatus(status_filter))
        if user_id is not None:
            query = query.filter(AuditLog.user_id == user_id)
        if start_date:
            try:
                sd = datetime.fromisoformat(start_date)
                query = query.filter(AuditLog.timestamp >= sd)
            except (ValueError, TypeError):
                pass
        if end_date:
            try:
                ed = datetime.fromisoformat(end_date)
                query = query.filter(AuditLog.timestamp <= ed)
            except (ValueError, TypeError):
                pass

        query = query.order_by(AuditLog.timestamp.desc())
        total = query.count()
        items = query.offset(skip).limit(limit).all()
        return items, total

    def get_risk_assessment(self) -> Dict[str, Any]:
        critical = self.db.query(AuditLog).filter(AuditLog.risk_level == RiskLevel.CRITICAL).count()
        high = self.db.query(AuditLog).filter(AuditLog.risk_level == RiskLevel.HIGH).count()
        medium = self.db.query(AuditLog).filter(AuditLog.risk_level == RiskLevel.MEDIUM).count()
        low = self.db.query(AuditLog).filter(AuditLog.risk_level == RiskLevel.LOW).count()

        total = critical + high + medium + low
        score = 100
        score -= critical * 10
        score -= high * 5
        score -= medium * 2
        score = max(0, score)

        return {
            "total_logs": total,
            "risk_distribution": {
                "critical": critical,
                "high": high,
                "medium": medium,
                "low": low,
            },
            "security_score": score,
            "risk_level": "CRITICAL" if critical > 0 else "HIGH" if high > 0 else "MEDIUM" if medium > 5 else "LOW",
        }
