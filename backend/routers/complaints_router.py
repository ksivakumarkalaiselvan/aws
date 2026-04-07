from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from database import get_db
import models, schemas, auth
from email_service import send_complaint_email
import os, shutil, uuid, threading, traceback

UPLOADS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

router = APIRouter(tags=["complaints"])


def _send_email_background(**kwargs):
    """Fire-and-forget email sender running in a daemon thread."""
    try:
        send_complaint_email(**kwargs)
    except Exception as e:
        print(f"[EMAIL-BG] Error sending email: {e}")


@router.get("/admins", response_model=list[schemas.AdminSummaryResponse])
def get_admins(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    admins = db.query(models.User).filter(models.User.role == models.RoleEnum.admin).all()
    return admins

@router.post("/complaints", response_model=schemas.ComplaintResponse)
def create_complaint(
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    priority: str = Form(...),
    assigned_admin_id: int = Form(...),
    file: UploadFile = File(None),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != models.RoleEnum.student:
        raise HTTPException(status_code=403, detail="Only students can create complaints")

    admin = db.query(models.User).filter(
        models.User.id == assigned_admin_id,
        models.User.role == models.RoleEnum.admin
    ).first()
    if not admin:
        raise HTTPException(status_code=404, detail="Selected admin not found")

    # Validate category and priority
    try:
        cat_enum = models.ComplaintCategoryEnum(category)
        pri_enum = models.ComplaintPriorityEnum(priority)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    # Handle optional file upload
    attachment_filename = None
    if file and file.filename:
        allowed_extensions = {".pdf", ".jpg", ".jpeg", ".png"}
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in allowed_extensions:
            raise HTTPException(status_code=400, detail="Only PDF, JPG, JPEG, PNG files are allowed")
        unique_name = f"{uuid.uuid4().hex}{ext}"
        save_path = os.path.join(UPLOADS_DIR, unique_name)
        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        attachment_filename = unique_name

    try:
        db_complaint = models.Complaint(
            title=title,
            description=description,
            category=cat_enum,
            priority=pri_enum,
            status=models.ComplaintStatusEnum.pending,
            student_id=current_user.id,
            assigned_admin_id=assigned_admin_id,
            attachment_path=attachment_filename
        )
        db.add(db_complaint)
        db.commit()
        db.refresh(db_complaint)
    except Exception as e:
        db.rollback()
        print(f"[DB] Error creating complaint: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

    # Send email notification to admin (truly non-blocking via daemon thread)
    admin_email = admin.email or ""
    if admin_email:
        t = threading.Thread(
            target=_send_email_background,
            kwargs=dict(
                admin_email=admin_email,
                admin_name=admin.name,
                student_name=current_user.name,
                complaint_title=title,
                complaint_description=description,
                complaint_id=db_complaint.id,
                category=category,
                priority=priority,
                attachment_filename=attachment_filename
            ),
            daemon=True
        )
        t.start()

    return build_complaint_response(db_complaint, db)

@router.get("/complaints", response_model=list[schemas.ComplaintResponse])
def get_complaints(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role == models.RoleEnum.student:
        complaints = db.query(models.Complaint).filter(
            models.Complaint.student_id == current_user.id
        ).order_by(models.Complaint.created_at.desc()).all()
    else:
        complaints = db.query(models.Complaint).filter(
            models.Complaint.assigned_admin_id == current_user.id
        ).order_by(models.Complaint.created_at.desc()).all()

    return [build_complaint_response(c, db) for c in complaints]

@router.get("/admin/dashboard", response_model=schemas.AdminDashboardStats)
def get_admin_dashboard(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != models.RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Only admins can access this endpoint")

    total = db.query(models.Complaint).filter(
        models.Complaint.assigned_admin_id == current_user.id
    ).count()
    pending = db.query(models.Complaint).filter(
        models.Complaint.assigned_admin_id == current_user.id,
        models.Complaint.status == models.ComplaintStatusEnum.pending
    ).count()
    resolved = db.query(models.Complaint).filter(
        models.Complaint.assigned_admin_id == current_user.id,
        models.Complaint.status == models.ComplaintStatusEnum.resolved
    ).count()

    return schemas.AdminDashboardStats(
        total_assigned=total,
        pending=pending,
        resolved=resolved
    )

@router.post("/reply/{id}")
def reply_complaint(
    id: int,
    message: str = Form(...),
    mark_resolved: str = Form("false"),
    file: UploadFile = File(None),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != models.RoleEnum.admin:
        raise HTTPException(status_code=403, detail="Only admins can reply")

    complaint = db.query(models.Complaint).filter(
        models.Complaint.id == id,
        models.Complaint.assigned_admin_id == current_user.id
    ).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found or not assigned to you")

    # Handle optional file upload
    attachment_filename = None
    if file and file.filename:
        allowed_extensions = {".pdf", ".jpg", ".jpeg", ".png"}
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in allowed_extensions:
            raise HTTPException(status_code=400, detail="Only PDF, JPG, JPEG, PNG files are allowed")
        unique_name = f"{uuid.uuid4().hex}{ext}"
        save_path = os.path.join(UPLOADS_DIR, unique_name)
        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        attachment_filename = unique_name

    response = models.Response(
        complaint_id=complaint.id,
        admin_id=current_user.id,
        message=message,
        attachment_path=attachment_filename
    )
    db.add(response)

    # mark_resolved comes as string from FormData
    if mark_resolved.lower() in ("true", "1", "yes"):
        complaint.status = models.ComplaintStatusEnum.resolved

    db.commit()
    return {"message": "Replied successfully"}

def build_complaint_response(complaint, db):
    responses = db.query(models.Response).filter(
        models.Response.complaint_id == complaint.id
    ).all()
    replies = []
    for r in responses:
        admin = db.query(models.User).filter(models.User.id == r.admin_id).first()
        admin_name = admin.name if admin else "System"
        replies.append(schemas.ReplyResponse(
            id=r.id,
            message=r.message,
            attachment_path=r.attachment_path,
            timestamp=r.timestamp,
            admin_name=admin_name
        ))

    return schemas.ComplaintResponse(
        id=complaint.id,
        title=complaint.title,
        description=complaint.description,
        category=complaint.category,
        priority=complaint.priority,
        status=complaint.status,
        student_id=complaint.student_id,
        assigned_admin_id=complaint.assigned_admin_id,
        attachment_path=complaint.attachment_path,
        created_at=complaint.created_at,
        updated_at=complaint.updated_at,
        responses=replies
    )
