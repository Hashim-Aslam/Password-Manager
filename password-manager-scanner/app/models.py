from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Text, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_master_password = Column(String)
    salt = Column(String)
    role = Column(String, default="user")  # admin or user
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)
    
    credentials = relationship("Credential", back_populates="owner")
    scans = relationship("ScanResult", back_populates="owner")

class Credential(Base):
    __tablename__ = "credentials"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    site_name = Column(String, index=True)
    url = Column(String, nullable=True)
    username = Column(String)
    encrypted_password = Column(Text)
    iv = Column(String)  # Initialization vector for encryption
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    owner = relationship("User", back_populates="credentials")

class ScanResult(Base):
    __tablename__ = "scan_results"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    target = Column(String, index=True)  # IP or domain
    scan_date = Column(DateTime(timezone=True), server_default=func.now())
    report_data = Column(JSON)
    
    owner = relationship("User", back_populates="scans")

class Vulnerability(Base):
    __tablename__ = "vulnerabilities"
    
    id = Column(Integer, primary_key=True, index=True)
    service_name = Column(String, index=True)
    version = Column(String)
    vulnerability_description = Column(Text)
    severity = Column(String)  # low, medium, high, critical
    reference_url = Column(String, nullable=True)