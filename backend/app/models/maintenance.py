import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Enum as SAEnum

from app.core.database import Base


class MaintenanceStatus(str, enum.Enum):
    SCHEDULED = "SCHEDULED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class MaintenanceType(str, enum.Enum):
    PREVENTIVE = "PREVENTIVE"
    CORRECTIVE = "CORRECTIVE"
    CALIBRATION = "CALIBRATION"
    INSPECTION = "INSPECTION"
    EMERGENCY = "EMERGENCY"


class Maintenance(Base):
    __tablename__ = "maintenance"

    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, nullable=False, index=True)
    vendor_id = Column(Integer, nullable=True)
    scheduled_date = Column(DateTime, nullable=False)
    completed_date = Column(DateTime, nullable=True)
    maintenance_type = Column(SAEnum(MaintenanceType), nullable=False)
    description = Column(Text, nullable=True)
    cost = Column(Float, nullable=False, default=0.0)
    status = Column(SAEnum(MaintenanceStatus), nullable=False, default=MaintenanceStatus.SCHEDULED)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "equipment_id": self.equipment_id,
            "vendor_id": self.vendor_id,
            "scheduled_date": self.scheduled_date.isoformat() if self.scheduled_date else None,
            "completed_date": self.completed_date.isoformat() if self.completed_date else None,
            "maintenance_type": self.maintenance_type.value,
            "description": self.description,
            "cost": self.cost,
            "status": self.status.value,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
