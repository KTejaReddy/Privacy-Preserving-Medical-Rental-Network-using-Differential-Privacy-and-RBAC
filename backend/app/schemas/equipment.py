from typing import Optional, Any, Dict, List
from pydantic import BaseModel, Field
from datetime import datetime


class EquipmentCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    manufacturer: str = Field(..., min_length=1, max_length=200)
    model_number: str = Field(..., min_length=1, max_length=100)
    serial_number: Optional[str] = None
    image_url: Optional[str] = None
    qr_code: Optional[str] = None
    specifications: Optional[Dict[str, Any]] = None
    status: str = "AVAILABLE"
    daily_rate: float = Field(..., gt=0)
    deposit_amount: float = Field(..., ge=0)
    location: Optional[str] = None
    vendor_id: Optional[int] = None


class EquipmentUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    category: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    manufacturer: Optional[str] = Field(None, min_length=1, max_length=200)
    model_number: Optional[str] = Field(None, min_length=1, max_length=100)
    serial_number: Optional[str] = None
    image_url: Optional[str] = None
    qr_code: Optional[str] = None
    specifications: Optional[Dict[str, Any]] = None
    status: Optional[str] = None
    daily_rate: Optional[float] = Field(None, gt=0)
    deposit_amount: Optional[float] = Field(None, ge=0)
    location: Optional[str] = None
    vendor_id: Optional[int] = None


class EquipmentResponse(BaseModel):
    id: int
    name: str
    category: str
    description: Optional[str] = None
    manufacturer: str
    model_number: str
    serial_number: Optional[str] = None
    image_url: Optional[str] = None
    qr_code: Optional[str] = None
    specifications: Optional[Dict[str, Any]] = None
    status: str
    daily_rate: float
    deposit_amount: float
    location: Optional[str] = None
    vendor_id: Optional[int] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class EquipmentListResponse(BaseModel):
    items: List[EquipmentResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
