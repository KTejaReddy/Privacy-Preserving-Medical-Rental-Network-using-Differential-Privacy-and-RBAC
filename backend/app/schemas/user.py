from typing import Optional, List
from pydantic import BaseModel, Field
from datetime import datetime


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    full_name: str
    avatar_url: Optional[str] = None
    is_active: bool
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class UserListResponse(BaseModel):
    items: List[UserResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class SwitchRoleRequest(BaseModel):
    role: str = Field(..., description="Role to switch to")


class CurrentUserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    full_name: str
    avatar_url: Optional[str] = None
    is_active: bool
    permissions: List[str] = []
