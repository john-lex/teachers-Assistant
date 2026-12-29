from datetime import date
from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import Attendance, Enrollment
from app.schemas import AttendanceIn, AttendanceOut
from app.security import DB, CurrentTeacher
from app.services.common import classroom, commit

router = APIRouter(prefix='/classrooms/{classroom_id}/attendance', tags=['Asistencia'])


def _ensure_all_enrolled(db: Session, classroom_id: int, student_ids: list[int]) -> None:
    stmt = select(Enrollment.student_id).where(
        Enrollment.classroom_id == classroom_id,
        Enrollment.student_id.in_(student_ids),
    )
    enrolled = set(db.scalars(stmt).all())
    if enrolled != set(student_ids):
        raise HTTPException(422, 'Todos los estudiantes deben estar inscritos en la clase')


def _load_existing_map(
    db: Session,
    classroom_id: int,
    day: date,
    student_ids: list[int],
) -> dict[int, Attendance]:
    stmt = select(Attendance).where(
        Attendance.classroom_id == classroom_id,
        Attendance.day == day,
        Attendance.student_id.in_(student_ids),
    )
    return {record.student_id: record for record in db.scalars(stmt).all()}


def _upsert_attendance_entries(
    db: Session,
    classroom_id: int,
    body: AttendanceIn,
    existing: dict[int, Attendance],
) -> list[Attendance]:
    records: list[Attendance] = []
    for entry in body.entries:
        record = existing.get(entry.student_id)
        if record is None:
            record = Attendance(classroom_id=classroom_id, day=body.day, **entry.model_dump())
            db.add(record)
        else:
            record.status = entry.status
            record.notes = entry.notes
        records.append(record)
    return records


@router.get('', response_model=list[AttendanceOut])
def list_attendance(classroom_id: int, db: DB, teacher: CurrentTeacher, day: date | None = None):
    classroom(db, classroom_id, teacher.id)
    stmt = select(Attendance).where(Attendance.classroom_id == classroom_id)
    if day:
        stmt = stmt.where(Attendance.day == day)
    return db.scalars(stmt.order_by(Attendance.day.desc(), Attendance.student_id)).all()


@router.put('', response_model=list[AttendanceOut])
def save_attendance(classroom_id: int, body: AttendanceIn, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id, active=True)
    student_ids = [entry.student_id for entry in body.entries]
    _ensure_all_enrolled(db, classroom_id, student_ids)
    existing = _load_existing_map(db, classroom_id, body.day, student_ids)
    records = _upsert_attendance_entries(db, classroom_id, body, existing)
    commit(db)
    return records
