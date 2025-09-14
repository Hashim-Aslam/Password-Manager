from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
import re

# Auth schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    master_password: str
    
    @validator('master_password')
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not re.search('[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search('[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search('[0-9]', v):
            raise ValueError('Password must contain at least one number')
        if not re.search('[^A-Za-z0-9]', v):
            raise ValueError('Password must contain at least one special character')
        return v

class UserLogin(BaseModel):
    email: EmailStr
    master_password: str

class UserInDB(UserBase):
    id: int
    role: str
    created_at: datetime
    last_login: Optional[datetime] = None
    
    class Config:
        orm_mode = True

class User(UserBase):
    id: int
    role: str
    
    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# Password manager schemas
class CredentialBase(BaseModel):
    site_name: str
    url: Optional[str] = None
    username: str
    notes: Optional[str] = None

class CredentialCreate(CredentialBase):
    password: str

class CredentialUpdate(BaseModel):
    site_name: Optional[str] = None
    url: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None
    notes: Optional[str] = None

class CredentialInDB(CredentialBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        orm_mode = True

class Credential(CredentialBase):
    id: int
    password: str  # Decrypted password
    created_at: datetime
    updated_at: datetime
    
    class Config:
        orm_mode = True

# Password generator schema
class PasswordGenRequest(BaseModel):
    length: int = Field(12, ge=8, le=64)
    include_uppercase: bool = True
    include_lowercase: bool = True
    include_numbers: bool = True
    include_symbols: bool = True

class PasswordGenResponse(BaseModel):
    password: str

# Vulnerability scanner schemas
class ScanRequest(BaseModel):
    target: str
    ports: Optional[List[int]] = None
    timeout: Optional[float] = 1.0
    
    @validator('target')
    def validate_target(cls, v):
        # Simple IP or domain validation
        ip_pattern = r'^(\d{1,3}\.){3}\d{1,3}$'
        domain_pattern = r'^[a-zA-Z0-9][-a-zA-Z0-9.]*\.[a-zA-Z]{2,}$'
        
        if not (re.match(ip_pattern, v) or re.match(domain_pattern, v)):
            raise ValueError('Invalid IP address or domain name')
        return v

class PortResult(BaseModel):
    port: int
    status: str
    service: Optional[str] = None
    banner: Optional[str] = None
    vulnerabilities: Optional[List[Dict[str, Any]]] = None

class ScanResultCreate(BaseModel):
    target: str
    report_data: Dict[str, Any]

class ScanResultResponse(BaseModel):
    id: int
    target: str
    scan_date: datetime
    report_data: Dict[str, Any]
    
    class Config:
        orm_mode = True

# Admin schemas
class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    
    @validator('role')
    def validate_role(cls, v):
        if v not in ['admin', 'user', 'tester']:
            raise ValueError('Role must be admin, user, or tester')
        return v

class UserStats(BaseModel):
    total_users: int
    users_by_role: Dict[str, int]