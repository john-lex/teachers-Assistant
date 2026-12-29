from datetime import date
from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from app.models import Attendance, Enrollment
from app.schemas import AttendanceIn, AttendanceOut
from app.security import DB, CurrentTeacher
from app.services.common import classroom, commit

router = APIRouter(prefix='/classrooms/{classroom_id}/attendance', tags=['Asistencia'])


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
    enrolled = set(db.scalars(select(Enrollment.student_id).where(
        Enrollment.classroom_id == classroom_id, Enrollment.student_id.in_(student_ids))).all())
    if enrolled != set(student_ids):
        raise HTTPException(422, 'Todos los estudiantes deben estar inscritos en la clase')
    existing = {record.student_id: record for record in db.scalars(select(Attendance).where(
        Attendance.classroom_id == classroom_id, Attendance.day == body.day,
        Attendance.student_id.in_(student_ids))).all()}
    records = []
    for entry in body.entries:
        record = existing.get(entry.student_id)
        if record is None:
            record = Attendance(classroom_id=classroom_id, day=body.day, **entry.model_dump())
            db.add(record)
        else:
            record.status, record.notes = entry.status, entry.notes
        records.append(record)
    commit(db)
    return records
