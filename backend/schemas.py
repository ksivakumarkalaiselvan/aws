from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from models import RoleEnum, ComplaintCategoryEnum, ComplaintPriorityEnum, ComplaintStatusEnum

class StudentCreate(BaseModel):
    name: str
    register_number: str
    password: str

class AdminCreate(BaseModel):
    name: str
    email: EmailStr
    department: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    role: RoleEnum
    register_number: Optional[str] = None
    email: Optional[str] = None
    department: Optional[str] = None

    class Config:
        from_attributes = True

class AdminSummaryResponse(BaseModel):
    id: int
    name: str
    department: str

    class Config:
        from_attributes = True

class ComplaintCreate(BaseModel):
    title: str
    description: str
    category: ComplaintCategoryEnum
    priority: ComplaintPriorityEnum
    assigned_admin_id: int

class ReplyCreate(BaseModel):
    message: str
    mark_resolved: bool

class ReplyResponse(BaseModel):
    id: int
    message: str
    attachment_path: Optional[str] = None
    timestamp: datetime
    admin_name: str

    class Config:
        from_attributes = True

class ComplaintResponse(BaseModel):
    id: int
    title: str
    description: str
    category: ComplaintCategoryEnum
    priority: ComplaintPriorityEnum
    status: ComplaintStatusEnum
    student_id: int
    assigned_admin_id: int
    attachment_path: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    responses: List[ReplyResponse] = []
    
    class Config:
        from_attributes = True
        
class AdminDashboardStats(BaseModel):
    total_assigned: int
    pending: int
    resolved: int
