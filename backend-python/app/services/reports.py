import csv
import io
from collections import Counter
from datetime import date
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import Attendance, Classroom, Enrollment, Student
from app.schemas import AttendanceReportItemOut, AttendanceReportOut

_CSV_FORMULA_PREFIXES = ('=', '+', '-', '@', '\t', '\r')
_CSV_HEADERS = [
    'Estudiante',
    'Correo',
    'PRESENT',
    'ABSENT',
    'LATE',
    'EXCUSED',
    'Total',
    '% Asistencia',
]


def validate_date_range(from_date: date | None, to_date: date | None) -> None:
    if from_date and to_date and from_date > to_date:
        raise HTTPException(422, 'La fecha "from_date" no puede ser mayor que "to_date"')


def _load_roster(db: Session, classroom_id: int, teacher_id: int) -> list[Student]:
    stmt = (
        select(Student)
        .join(Enrollment, Student.id == Enrollment.student_id)
        .where(Enrollment.classroom_id == classroom_id, Student.teacher_id == teacher_id)
        .order_by(Student.first_name, Student.last_name, Student.id)
    )
    return list(db.scalars(stmt).all())


def _load_records(
    db: Session,
    classroom_id: int,
    from_date: date | None,
    to_date: date | None,
) -> list[Attendance]:
    stmt = select(Attendance).where(Attendance.classroom_id == classroom_id)
    if from_date:
        stmt = stmt.where(Attendance.day >= from_date)
    if to_date:
        stmt = stmt.where(Attendance.day <= to_date)
    return list(db.scalars(stmt).all())


def _group_counts(records: list[Attendance]) -> dict[int, Counter[str]]:
    grouped: dict[int, Counter[str]] = {}
    for record in records:
        counter = grouped.setdefault(record.student_id, Counter())
        counter[record.status] += 1
    return grouped


def _build_item(student: Student, counts: Counter[str]) -> AttendanceReportItemOut:
    present = counts['PRESENT']
    absent = counts['ABSENT']
    late = counts['LATE']
    excused = counts['EXCUSED']
    total = present + absent + late + excused
    attended = present + late + excused
    rate = round((attended / total) * 100) if total > 0 else 0
    return AttendanceReportItemOut(
        student_id=student.id,
        student_name=f'{student.first_name} {student.last_name}',
        email=student.email,
        PRESENT=present,
        ABSENT=absent,
        LATE=late,
        EXCUSED=excused,
        total=total,
        attendance_rate=rate,
    )


def build_classroom_attendance_report(
    db: Session,
    classroom_obj: Classroom,
    teacher_id: int,
    from_date: date | None = None,
    to_date: date | None = None,
) -> AttendanceReportOut:
    roster = _load_roster(db, classroom_obj.id, teacher_id)
    records = _load_records(db, classroom_obj.id, from_date, to_date)
    grouped = _group_counts(records)
    items = [_build_item(student, grouped.get(student.id, Counter())) for student in roster]
    return AttendanceReportOut(
        classroom_id=classroom_obj.id,
        classroom_name=classroom_obj.name,
        from_date=from_date,
        to_date=to_date,
        total_records=len(records),
        items=items,
    )


def _sanitize_csv_cell(value: object) -> str:
    text = str(value)
    # ISO 27001: neutralizar inyección de fórmulas en hojas de cálculo.
    if text.startswith(_CSV_FORMULA_PREFIXES):
        return f"'{text}"
    return text


def render_attendance_csv(report: AttendanceReportOut) -> str:
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator='\r\n')
    writer.writerow(_CSV_HEADERS)
    for item in report.items:
        writer.writerow([
            _sanitize_csv_cell(item.student_name),
            _sanitize_csv_cell(item.email),
            item.PRESENT,
            item.ABSENT,
            item.LATE,
            item.EXCUSED,
            item.total,
            f'{item.attendance_rate}%',
        ])
    return '\ufeff' + buffer.getvalue()
