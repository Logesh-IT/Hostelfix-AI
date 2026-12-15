from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey, Enum
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime
import uuid

Base = declarative_base()

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(String(20), nullable=False) # student, admin, staff
    hostel_block = Column(String(50), nullable=True)
    room_number = Column(String(20), nullable=True)
    department = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    complaints = relationship("Complaint", back_populates="student")

class Complaint(Base):
    __tablename__ = "complaints"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    reference_id = Column(String(20), unique=True, nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    hostel_block = Column(String(50), nullable=False, index=True)
    location_details = Column(String(100), nullable=True)
    student_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    
    category = Column(String(50), nullable=False)
    predicted_category = Column(String(50), nullable=False)
    category_confidence = Column(Float, nullable=False)
    
    priority = Column(String(20), nullable=False, index=True)
    predicted_priority = Column(String(20), nullable=False)
    priority_confidence = Column(Float, nullable=False)
    
    department = Column(String(100), nullable=False)
    status = Column(String(20), default="pending", index=True) # pending, in_progress, resolved, rejected
    
    safety_alert = Column(Boolean, default=False)
    safety_hazard_type = Column(String(50), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    resolution_time_hours = Column(Float, nullable=True)
    resolution_remarks = Column(Text, nullable=True)
    
    student = relationship("User", back_populates="complaints")
    status_history = relationship("ComplaintStatusHistory", back_populates="complaint")

class ComplaintStatusHistory(Base):
    __tablename__ = "complaint_status_history"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id"), nullable=False)
    changed_by_id = Column(String(36), nullable=False)
    old_status = Column(String(20), nullable=False)
    new_status = Column(String(20), nullable=False)
    remarks = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    complaint = relationship("Complaint", back_populates="status_history")

class ModelVersion(Base):
    __tablename__ = "model_versions"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    version_tag = Column(String(50), nullable=False)
    category_algorithm = Column(String(100), nullable=False)
    priority_algorithm = Column(String(100), nullable=False)
    category_accuracy = Column(Float, nullable=False)
    priority_accuracy = Column(Float, nullable=False)
    trained_samples = Column(Integer, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
