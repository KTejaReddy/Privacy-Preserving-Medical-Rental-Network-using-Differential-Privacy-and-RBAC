from typing import Optional, List
from pydantic import BaseModel, Field
from datetime import datetime


class RentalCreate(BaseModel):
    equipment_id: int = Field(..., gt=0)
    patient_id: Optional[int] = None
    hospital_id: Optional[int] = None
    start_date: str
    end_date: str
    notes: Optional[str] = None


class RentalUpdate(BaseModel):
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    actual_return_date: Optional[str] = None
    status: Optional[str] = None
    total_cost: Optional[float] = None
    deposit_paid: Optional[float] = None
    payment_status: Optional[str] = None
    notes: Optional[str] = None


class RentalResponse(BaseModel):
    id: int
    equipment_id: int
    patient_id: Optional[int] = None
    hospital_id: Optional[int] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    actual_return_date: Optional[str] = None
    status: str
    total_cost: float
    deposit_paid: float
    payment_status: str
    notes: Optional[str] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class RentalListResponse(BaseModel):
    items: List[RentalResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
