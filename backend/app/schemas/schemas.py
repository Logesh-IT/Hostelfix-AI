from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Auth Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str # student, admin, staff
    hostel_block: Optional[str] = None
    room_number: Optional[str] = None
    department: Optional[str] = None # For staff

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    created_at: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Complaint Schemas
class ComplaintCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    description: str = Field(..., min_length=10)
    hostel_block: str
    location_details: Optional[str] = None

class StatusUpdate(BaseModel):
    status: str # pending, in_progress, resolved, rejected
    remarks: Optional[str] = None

class AssignmentUpdate(BaseModel):
    department: str
    assigned_to_id: Optional[str] = None
    priority_override: Optional[str] = None
    category_override: Optional[str] = None
    notes: Optional[str] = None

class ComplaintFeedback(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comments: Optional[str] = None
    is_reopened: bool = False

class ComplaintResponse(BaseModel):
    id: str
    reference_id: str
    title: str
    description: str
    hostel_block: str
    location_details: Optional[str]
    student_id: str
    student_name: str
    student_email: str
    category: str
    predicted_category: str
    category_confidence: float
    priority: str
    predicted_priority: str
    priority_confidence: float
    department: str
    status: str
    safety_alert: bool
    safety_hazard_type: Optional[str]
    created_at: str
    updated_at: str
    resolved_at: Optional[str]
    resolution_time_hours: Optional[float]
    resolution_remarks: Optional[str]
    status_history: List[Dict[str, Any]] = []

# ML Schemas
class PredictRequest(BaseModel):
    text: str
    hostel_block: Optional[str] = None

class PredictResponse(BaseModel):
    predicted_category: str
    category_confidence: float
    predicted_priority: str
    priority_confidence: float
    recommended_department: str
    safety_alert: bool
    safety_hazard_type: Optional[str]
    safety_override_reason: Optional[str]

class DuplicateCheckRequest(BaseModel):
    text: str
    hostel_block: Optional[str] = None

class DuplicateMatch(BaseModel):
    complaint_id: str
    reference_id: str
    title: str
    similarity_score: float
    status: str
    created_at: str

class DuplicateCheckResponse(BaseModel):
    has_potential_duplicate: bool
    matches: List[DuplicateMatch] = []
