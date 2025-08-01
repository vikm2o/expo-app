from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict, field_validator
from app.models.user import UserRole


class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    role: UserRole = UserRole.STUDENT
    avatar_url: Optional[str] = None
    date_of_birth: Optional[datetime] = None
    grade_level: Optional[int] = None
    phone_number: Optional[str] = None
    school_name: Optional[str] = None
    subject_specialization: Optional[str] = None


class UserCreate(UserBase):
    password: str
    parent_email: Optional[EmailStr] = None  # For student registration
    
    @field_validator('grade_level')
    def validate_grade_level(cls, v):
        if v is not None and (v < 1 or v > 12):
            raise ValueError('Grade level must be between 1 and 12')
        return v


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    grade_level: Optional[int] = None
    phone_number: Optional[str] = None
    school_name: Optional[str] = None
    subject_specialization: Optional[str] = None
    password: Optional[str] = None


class UserInDBBase(UserBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    is_active: bool
    is_superuser: bool
    created_at: datetime
    updated_at: Optional[datetime] = None


class User(UserInDBBase):
    pass


class UserInDB(UserInDBBase):
    hashed_password: str


class ChildParentAssociationCreate(BaseModel):
    child_id: int
    parent_id: int
    relationship_type: str = "parent"
    approval_required: bool = True
    spending_limit: float = 0.0


class ChildParentAssociation(ChildParentAssociationCreate):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    created_at: datetime