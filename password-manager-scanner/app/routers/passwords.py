from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Credential
from app.schemas import (
    CredentialCreate, 
    CredentialUpdate, 
    Credential as CredentialSchema,
    PasswordGenRequest,
    PasswordGenResponse
)
from app.dependencies import get_current_active_user
from app.utils.crypto import encrypt_password, decrypt_password
from app.utils.password_generator import generate_password
from app.config import settings

router = APIRouter(
    prefix=f"{settings.API_V1_STR}/passwords",
    tags=["passwords"]
)

@router.get("/", response_model=List[CredentialSchema])
def get_credentials(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    credentials = db.query(Credential).filter(
        Credential.user_id == current_user.id
    ).offset(skip).limit(limit).all()
    
    # Decrypt passwords
    result = []
    for cred in credentials:
        cred_dict = {
            "id": cred.id,
            "site_name": cred.site_name,
            "url": cred.url,
            "username": cred.username,
            "password": decrypt_password(
                cred.encrypted_password, 
                current_user.hashed_master_password, 
                current_user.salt
            ),
            "notes": cred.notes,
            "created_at": cred.created_at,
            "updated_at": cred.updated_at
        }
        result.append(cred_dict)
    
    return result

@router.get("/{credential_id}", response_model=CredentialSchema)
def get_credential(
    credential_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    credential = db.query(Credential).filter(
        Credential.id == credential_id,
        Credential.user_id == current_user.id
    ).first()
    
    if not credential:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credential not found"
        )
    
    # Decrypt password
    result = {
        "id": credential.id,
        "site_name": credential.site_name,
        "url": credential.url,
        "username": credential.username,
        "password": decrypt_password(
            credential.encrypted_password, 
            current_user.hashed_master_password, 
            current_user.salt
        ),
        "notes": credential.notes,
        "created_at": credential.created_at,
        "updated_at": credential.updated_at
    }
    
    return result

@router.post("/", response_model=CredentialSchema)
def create_credential(
    credential_in: CredentialCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Encrypt the password
    encrypted_password, iv = encrypt_password(
        credential_in.password, 
        current_user.hashed_master_password, 
        current_user.salt
    )
    
    # Create new credential
    new_credential = Credential(
        user_id=current_user.id,
        site_name=credential_in.site_name,
        url=credential_in.url,
        username=credential_in.username,
        encrypted_password=encrypted_password,
        iv=iv,
        notes=credential_in.notes
    )
    
    db.add(new_credential)
    db.commit()
    db.refresh(new_credential)
    
    # Return with decrypted password
    result = {
        "id": new_credential.id,
        "site_name": new_credential.site_name,
        "url": new_credential.url,
        "username": new_credential.username,
        "password": credential_in.password,  # Use original password
        "notes": new_credential.notes,
        "created_at": new_credential.created_at,
        "updated_at": new_credential.updated_at
    }
    
    return result

@router.put("/{credential_id}", response_model=CredentialSchema)
def update_credential(
    credential_id: int,
    credential_in: CredentialUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    credential = db.query(Credential).filter(
        Credential.id == credential_id,
        Credential.user_id == current_user.id
    ).first()
    
    if not credential:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credential not found"
        )
    
    # Update fields if provided
    if credential_in.site_name is not None:
        credential.site_name = credential_in.site_name
    if credential_in.url is not None:
        credential.url = credential_in.url
    if credential_in.username is not None:
        credential.username = credential_in.username
    if credential_in.notes is not None:
        credential.notes = credential_in.notes
    
    # Handle password update if provided
    if credential_in.password is not None:
        encrypted_password, iv = encrypt_password(
            credential_in.password, 
            current_user.hashed_master_password, 
            current_user.salt
        )
        credential.encrypted_password = encrypted_password
        credential.iv = iv
    
    db.commit()
    db.refresh(credential)
    
    # Return with decrypted password
    decrypted_password = decrypt_password(
        credential.encrypted_password, 
        current_user.hashed_master_password, 
        current_user.salt
    )
    
    result = {
        "id": credential.id,
        "site_name": credential.site_name,
        "url": credential.url,
        "username": credential.username,
        "password": decrypted_password,
        "notes": credential.notes,
        "created_at": credential.created_at,
        "updated_at": credential.updated_at
    }
    
    return result

@router.delete("/{credential_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_credential(
    credential_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    credential = db.query(Credential).filter(
        Credential.id == credential_id,
        Credential.user_id == current_user.id
    ).first()
    
    if not credential:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credential not found"
        )
    
    db.delete(credential)
    db.commit()
    
    return None

@router.post("/generate", response_model=PasswordGenResponse)
def generate_random_password(request: PasswordGenRequest):
    password = generate_password(
        length=request.length,
        include_uppercase=request.include_uppercase,
        include_lowercase=request.include_lowercase,
        include_numbers=request.include_numbers,
        include_symbols=request.include_symbols
    )
    
    return {"password": password}