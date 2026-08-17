import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, DateTime, String, Text, Enum as SAEnum

from app.core.database import Base


class RentalStatus(str, enum.Enum):
    PENDING = "PENDING"
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    OVERDUE = "OVERDUE"


class PaymentStatus(str, enum.Enum):
    PENDING = "PENDING"
    PAID = "PAID"
    REFUNDED = "REFUNDED"
    FAILED = "FAILED"


class Rental(Base):
    __tablename__ = "rentals"

    id = Column(Integer, primary_key=True, index=True)
    equipment_id = Column(Integer, nullable=False, index=True)
    patient_id = Column(Integer, nullable=True, index=True)
    hospital_id = Column(Integer, nullable=True, index=True)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    actual_return_date = Column(DateTime, nullable=True)
    status = Column(SAEnum(RentalStatus), nullable=False, default=RentalStatus.PENDING)
    total_cost = Column(Float, nullable=False, default=0.0)
    deposit_paid = Column(Float, nullable=False, default=0.0)
    payment_status = Column(SAEnum(PaymentStatus), nullable=False, default=PaymentStatus.PENDING)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "equipment_id": self.equipment_id,
            "patient_id": self.patient_id,
            "hospital_id": self.hospital_id,
            "start_date": self.start_date.isoformat() if self.start_date else None,
            "end_date": self.end_date.isoformat() if self.end_date else None,
            "actual_return_date": self.actual_return_date.isoformat() if self.actual_return_date else None,
            "status": self.status.value,
            "total_cost": self.total_cost,
            "deposit_paid": self.deposit_paid,
            "payment_status": self.payment_status.value,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
