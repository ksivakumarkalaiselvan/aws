from sqlalchemy import Column, Integer, String, Enum, ForeignKey, DateTime
from sqlalchemy.orm import relationship
import enum
from datetime import datetime
from database import Base

class RoleEnum(str, enum.Enum):
    student = "student"
    admin = "admin"

class ComplaintCategoryEnum(str, enum.Enum):
    academic = "academic"
    administrative = "administrative"
    hostel = "hostel"
    other = "other"

class ComplaintPriorityEnum(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"

class ComplaintStatusEnum(str, enum.Enum):
    pending = "pending"
    resolved = "resolved"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    register_number = Column(String, unique=True, index=True, nullable=True) # Student ID
    email = Column(String, unique=True, index=True, nullable=True) # Admin ID
    password = Column(String)
    role = Column(Enum(RoleEnum), default=RoleEnum.student)
    department = Column(String, nullable=True) # For admins

    complaints_made = relationship("Complaint", back_populates="student", foreign_keys='Complaint.student_id')
    complaints_assigned = relationship("Complaint", back_populates="admin", foreign_keys='Complaint.assigned_admin_id')
    admin_replies = relationship("Response", back_populates="admin")

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    category = Column(Enum(ComplaintCategoryEnum))
    priority = Column(Enum(ComplaintPriorityEnum))
    status = Column(Enum(ComplaintStatusEnum), default=ComplaintStatusEnum.pending)
    student_id = Column(Integer, ForeignKey("users.id"))
    assigned_admin_id = Column(Integer, ForeignKey("users.id"))
    attachment_path = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    student = relationship("User", back_populates="complaints_made", foreign_keys=[student_id])
    admin = relationship("User", back_populates="complaints_assigned", foreign_keys=[assigned_admin_id])
    responses = relationship("Response", back_populates="complaint")

class Response(Base):
    __tablename__ = "responses"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"))
    admin_id = Column(Integer, ForeignKey("users.id"))
    message = Column(String)
    attachment_path = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    complaint = relationship("Complaint", back_populates="responses")
    admin = relationship("User", back_populates="admin_replies")
