from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, ScanResult
from app.schemas import ScanRequest, ScanResultResponse
from app.dependencies import get_current_active_user
from app.utils.scanner import scan_target
from app.config import settings

router = APIRouter(
    prefix=f"{settings.API_V1_STR}/scanner",
    tags=["scanner"]
)

@router.post("/scan", response_model=ScanResultResponse)
def run_scan(
    scan_request: ScanRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Run the scan
    scan_results = scan_target(
        target=scan_request.target,
        ports=scan_request.ports,
        timeout=scan_request.timeout
    )
    
    # Save scan results to database
    new_scan = ScanResult(
        user_id=current_user.id,
        target=scan_request.target,
        report_data=scan_results
    )
    
    db.add(new_scan)
    db.commit()
    db.refresh(new_scan)
    
    return new_scan

@router.get("/history", response_model=List[ScanResultResponse])
def get_scan_history(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    scans = db.query(ScanResult).filter(
        ScanResult.user_id == current_user.id
    ).order_by(ScanResult.scan_date.desc()).offset(skip).limit(limit).all()
    
    return scans

@router.get("/{scan_id}", response_model=ScanResultResponse)
def get_scan_result(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    scan = db.query(ScanResult).filter(
        ScanResult.id == scan_id,
        ScanResult.user_id == current_user.id
    ).first()
    
    if not scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan result not found"
        )
    
    return scan

@router.delete("/{scan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_scan_result(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    scan = db.query(ScanResult).filter(
        ScanResult.id == scan_id,
        ScanResult.user_id == current_user.id
    ).first()
    
    if not scan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scan result not found"
        )
    
    db.delete(scan)
    db.commit()
    
    return None