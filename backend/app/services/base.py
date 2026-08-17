from typing import Generic, TypeVar, Type, Optional, List, Any, Dict
from sqlalchemy.orm import Session
from sqlalchemy import desc as sa_desc
from datetime import datetime, timezone

ModelType = TypeVar("ModelType")


class BaseService(Generic[ModelType]):
    def __init__(self, model: Type[ModelType], db: Session):
        self.model = model
        self.db = db

    def get(self, id: int) -> Optional[ModelType]:
        return self.db.query(self.model).filter(self.model.id == id).first()

    def get_all(
        self,
        skip: int = 0,
        limit: int = 20,
        sort_by: Optional[str] = None,
        sort_order: str = "asc",
        filters: Optional[Dict[str, Any]] = None,
    ) -> tuple[List[ModelType], int]:
        query = self.db.query(self.model)

        if filters:
            for field, value in filters.items():
                if hasattr(self.model, field) and value is not None:
                    column = getattr(self.model, field)
                    query = query.filter(column == value)

        total = query.count()

        if sort_by and hasattr(self.model, sort_by):
            column = getattr(self.model, sort_by)
            if sort_order == "desc":
                query = query.order_by(sa_desc(column))
            else:
                query = query.order_by(column)

        items = query.offset(skip).limit(limit).all()
        return items, total

    def create(self, data: Dict[str, Any]) -> ModelType:
        obj = self.model(**data)
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return obj

    def update(self, id: int, data: Dict[str, Any]) -> Optional[ModelType]:
        obj = self.get(id)
        if not obj:
            return None
        for key, value in data.items():
            if value is not None and hasattr(obj, key):
                setattr(obj, key, value)
        if hasattr(obj, "updated_at"):
            obj.updated_at = datetime.now(timezone.utc)
        self.db.commit()
        self.db.refresh(obj)
        return obj

    def delete(self, id: int) -> bool:
        obj = self.get(id)
        if not obj:
            return False
        self.db.delete(obj)
        self.db.commit()
        return True

    def count(self) -> int:
        return self.db.query(self.model).count()

    def search(self, field: str, value: str, skip: int = 0, limit: int = 20) -> tuple[List[ModelType], int]:
        if hasattr(self.model, field):
            column = getattr(self.model, field)
            query = self.db.query(self.model).filter(column.ilike(f"%{value}%"))
            total = query.count()
            items = query.offset(skip).limit(limit).all()
            return items, total
        return [], 0
