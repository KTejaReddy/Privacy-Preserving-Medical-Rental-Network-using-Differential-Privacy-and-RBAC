import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, Text, Enum as SAEnum

from app.core.database import Base


class EquipmentStatus(str, enum.Enum):
    AVAILABLE = "AVAILABLE"
    RENTED = "RENTED"
    MAINTENANCE = "MAINTENANCE"
    RETIRED = "RETIRED"


class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    manufacturer = Column(String(200), nullable=False)
    model_number = Column(String(100), nullable=False)
    serial_number = Column(String(100), unique=True, nullable=True)
    image_url = Column(String(500), nullable=True)
    qr_code = Column(String(500), nullable=True)
    specifications = Column(JSON, nullable=True)
    status = Column(SAEnum(EquipmentStatus), nullable=False, default=EquipmentStatus.AVAILABLE)
    daily_rate = Column(Float, nullable=False)
    deposit_amount = Column(Float, nullable=False)
    location = Column(String(200), nullable=True)
    vendor_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "description": self.description,
            "manufacturer": self.manufacturer,
            "model_number": self.model_number,
            "serial_number": self.serial_number,
            "image_url": self.image_url,
            "qr_code": self.qr_code,
            "specifications": self.specifications,
            "status": self.status.value,
            "daily_rate": self.daily_rate,
            "deposit_amount": self.deposit_amount,
            "location": self.location,
            "vendor_id": self.vendor_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
