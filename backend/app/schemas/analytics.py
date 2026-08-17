from typing import Optional, Any, Dict, List
from pydantic import BaseModel, Field


class NoisyValue(BaseModel):
    original: float
    noisy: float
    epsilon_used: float
    privacy_budget: float


class EquipmentStatsResponse(BaseModel):
    total_equipment: NoisyValue
    available_count: NoisyValue
    rented_count: NoisyValue
    maintenance_count: NoisyValue
    retired_count: NoisyValue
    average_daily_rate: NoisyValue
    total_value: NoisyValue
    category_breakdown: List[Dict[str, Any]]
    epsilon: float


class RentalStatsResponse(BaseModel):
    total_rentals: NoisyValue
    active_rentals: NoisyValue
    completed_rentals: NoisyValue
    cancelled_rentals: NoisyValue
    overdue_rentals: NoisyValue
    average_rental_duration: NoisyValue
    epsilon: float


class RevenueStatsResponse(BaseModel):
    total_revenue: NoisyValue
    pending_payments: NoisyValue
    completed_payments: NoisyValue
    average_transaction: NoisyValue
    monthly_revenue: List[Dict[str, Any]]
    epsilon: float


class PrivacyLabResponse(BaseModel):
    original_value: float
    noise_added: float
    protected_value: float
    epsilon: float
    sensitivity: float
    privacy_budget_used: float
    is_private: bool
