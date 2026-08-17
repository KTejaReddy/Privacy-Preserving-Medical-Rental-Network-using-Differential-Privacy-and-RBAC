from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.equipment import Equipment, EquipmentStatus
from app.models.rental import Rental, RentalStatus
from app.models.payment import Payment, TransactionStatus
from app.services.differential_privacy import get_noisy_value, validate_epsilon
from app.core.config import settings


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db

    def get_equipment_stats(self, epsilon: float) -> Dict[str, Any]:
        eps = validate_epsilon(epsilon)

        total = self.db.query(Equipment).count()
        available = self.db.query(Equipment).filter(Equipment.status == EquipmentStatus.AVAILABLE).count()
        rented = self.db.query(Equipment).filter(Equipment.status == EquipmentStatus.RENTED).count()
        maintenance = self.db.query(Equipment).filter(Equipment.status == EquipmentStatus.MAINTENANCE).count()
        retired = self.db.query(Equipment).filter(Equipment.status == EquipmentStatus.RETIRED).count()

        avg_rate = self.db.query(func.avg(Equipment.daily_rate)).scalar() or 0.0
        total_val = self.db.query(func.sum(Equipment.daily_rate * 365)).scalar() or 0.0

        categories = (
            self.db.query(Equipment.category, func.count(Equipment.id))
            .group_by(Equipment.category)
            .all()
        )
        category_breakdown = [{"category": c, "count": n} for c, n in categories]

        noisy_category = []
        for cb in category_breakdown:
            noisy_cat = cb.copy()
            noisy_cat["count"] = get_noisy_value(float(cb["count"]), eps)
            noisy_category.append(noisy_cat)

        return {
            "total_equipment": get_noisy_value(float(total), eps),
            "available_count": get_noisy_value(float(available), eps),
            "rented_count": get_noisy_value(float(rented), eps),
            "maintenance_count": get_noisy_value(float(maintenance), eps),
            "retired_count": get_noisy_value(float(retired), eps),
            "average_daily_rate": get_noisy_value(float(avg_rate), eps),
            "total_value": get_noisy_value(float(total_val), eps),
            "category_breakdown": noisy_category,
            "epsilon": eps,
        }

    def get_rental_stats(self, epsilon: float) -> Dict[str, Any]:
        eps = validate_epsilon(epsilon)

        total = self.db.query(Rental).count()
        active = self.db.query(Rental).filter(Rental.status == RentalStatus.ACTIVE).count()
        completed = self.db.query(Rental).filter(Rental.status == RentalStatus.COMPLETED).count()
        cancelled = self.db.query(Rental).filter(Rental.status == RentalStatus.CANCELLED).count()
        overdue = self.db.query(Rental).filter(Rental.status == RentalStatus.OVERDUE).count()

        avg_duration = (
            self.db.query(
                func.avg(
                    func.julianday(Rental.end_date) - func.julianday(Rental.start_date)
                )
            ).scalar() or 0.0
        )

        return {
            "total_rentals": get_noisy_value(float(total), eps),
            "active_rentals": get_noisy_value(float(active), eps),
            "completed_rentals": get_noisy_value(float(completed), eps),
            "cancelled_rentals": get_noisy_value(float(cancelled), eps),
            "overdue_rentals": get_noisy_value(float(overdue), eps),
            "average_rental_duration": get_noisy_value(float(avg_duration), eps),
            "epsilon": eps,
        }

    def get_revenue_stats(self, epsilon: float) -> Dict[str, Any]:
        eps = validate_epsilon(epsilon)

        total_rev = self.db.query(func.sum(Payment.amount)).scalar() or 0.0
        pending = (
            self.db.query(func.sum(Payment.amount))
            .filter(Payment.payment_status == TransactionStatus.PENDING)
            .scalar()
            or 0.0
        )
        completed = (
            self.db.query(func.sum(Payment.amount))
            .filter(Payment.payment_status == TransactionStatus.COMPLETED)
            .scalar()
            or 0.0
        )
        avg_txn = self.db.query(func.avg(Payment.amount)).scalar() or 0.0

        monthly = (
            self.db.query(
                func.strftime("%Y-%m", Payment.created_at).label("month"),
                func.sum(Payment.amount).label("revenue"),
            )
            .group_by("month")
            .order_by("month")
            .all()
        )
        noisy_monthly = [
            {"month": m.month, "revenue": get_noisy_value(float(m.revenue), eps)}
            for m in monthly
        ]

        return {
            "total_revenue": get_noisy_value(float(total_rev), eps),
            "pending_payments": get_noisy_value(float(pending), eps),
            "completed_payments": get_noisy_value(float(completed), eps),
            "average_transaction": get_noisy_value(float(avg_txn), eps),
            "monthly_revenue": noisy_monthly,
            "epsilon": eps,
        }
