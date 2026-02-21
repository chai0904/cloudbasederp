"""
Student router — View attendance, view marks, apply OD.
All queries use user_id (Supabase UUID) not Firebase UID.
"""

from fastapi import APIRouter, Depends
from app.core.security import require_role
from app.core.middleware import get_tenant_id
from app.core.database import get_supabase
from app.schemas.workflow import ODApply
from app.utils.response import success_response

router = APIRouter(prefix="/api/student", tags=["Student"])


@router.get("/attendance")
async def get_my_attendance(
    user: dict = Depends(require_role(["student"])),
):
    db = get_supabase()
    tenant_id = get_tenant_id(user)
    user_id = user.get("user_id", user.get("uid"))

    result = (
        db.table("attendance")
        .select("*, subjects(name, code)")
        .eq("tenant_id", tenant_id)
        .eq("student_id", user_id)
        .order("date", desc=True)
        .execute()
    )

    # Calculate per-subject percentage
    subject_stats = {}
    for rec in result.data:
        sid = rec["subject_id"]
        subject_info = rec.get("subjects", {})
        if sid not in subject_stats:
            subject_stats[sid] = {
                "total": 0, "present": 0,
                "subject_name": subject_info.get("name", ""),
                "subject_code": subject_info.get("code", ""),
            }
        subject_stats[sid]["total"] += 1
        if rec["status"] in ("present", "od"):
            subject_stats[sid]["present"] += 1

    summary = []
    for subject_id, stats in subject_stats.items():
        pct = (stats["present"] / stats["total"] * 100) if stats["total"] > 0 else 0
        summary.append({
            "subject_id": subject_id,
            "subject_name": stats["subject_name"],
            "subject_code": stats["subject_code"],
            "total_sessions": stats["total"],
            "present": stats["present"],
            "percentage": round(pct, 2),
            "flagged": pct < 75,
        })

    return success_response(data={
        "summary": summary,
        "records": result.data,
    })


@router.get("/marks")
async def get_my_marks(
    user: dict = Depends(require_role(["student"])),
):
    """Get marks — only visible after admin lock."""
    db = get_supabase()
    tenant_id = get_tenant_id(user)
    user_id = user.get("user_id", user.get("uid"))

    result = (
        db.table("internal_marks")
        .select("*, subjects(name, code)")
        .eq("tenant_id", tenant_id)
        .eq("student_id", user_id)
        .eq("status", "locked")
        .execute()
    )
    return success_response(data=result.data)


@router.post("/od/apply")
async def apply_od(
    body: ODApply,
    user: dict = Depends(require_role(["student"])),
):
    db = get_supabase()
    tenant_id = get_tenant_id(user)
    user_id = user.get("user_id", user.get("uid"))

    data = {
        "tenant_id": tenant_id,
        "student_id": user_id,
        "subject_id": body.subject_id,
        "date": body.date.isoformat(),
        "reason": body.reason,
        "document_url": body.document_url,
        "status": "pending_faculty",
    }
    result = db.table("od_requests").insert(data).execute()
    return success_response(data=result.data, message="OD request submitted")


@router.get("/od/status")
async def get_my_od_requests(
    user: dict = Depends(require_role(["student"])),
):
    db = get_supabase()
    tenant_id = get_tenant_id(user)
    user_id = user.get("user_id", user.get("uid"))

    result = (
        db.table("od_requests")
        .select("*, subjects(name, code)")
        .eq("tenant_id", tenant_id)
        .eq("student_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )
    return success_response(data=result.data)


@router.get("/my-subjects")
async def get_my_subjects(
    user: dict = Depends(require_role(["student"])),
):
    """Get subjects the student is enrolled in."""
    db = get_supabase()
    tenant_id = get_tenant_id(user)
    user_id = user.get("user_id", user.get("uid"))

    enrollments = (
        db.table("student_enrollments")
        .select("semester_id, program_id")
        .eq("tenant_id", tenant_id)
        .eq("student_id", user_id)
        .execute()
    )

    if not enrollments.data:
        return success_response(data=[])

    # Get subjects for enrolled semesters
    semester_ids = list(set(e["semester_id"] for e in enrollments.data))
    subjects = (
        db.table("subjects")
        .select("id, name, code, max_marks")
        .eq("tenant_id", tenant_id)
        .in_("semester_id", semester_ids)
        .order("code")
        .execute()
    )
    return success_response(data=subjects.data)
