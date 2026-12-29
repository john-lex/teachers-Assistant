from datetime import date
from fastapi import APIRouter, Response
from app.schemas import AttendanceReportOut
from app.security import DB, CurrentTeacher
from app.services.common import classroom
from app.services.reports import (
    build_classroom_attendance_report,
    render_attendance_csv,
    validate_date_range,
)

router = APIRouter(prefix='/classrooms/{classroom_id}/reports', tags=['Reportes'])


@router.get('/attendance', response_model=AttendanceReportOut)
def get_attendance_report(
    classroom_id: int,
    db: DB,
    teacher: CurrentTeacher,
    from_date: date | None = None,
    to_date: date | None = None,
) -> AttendanceReportOut:
    validate_date_range(from_date, to_date)
    cls = classroom(db, classroom_id, teacher.id)
    return build_classroom_attendance_report(db, cls, teacher.id, from_date, to_date)


@router.get('/attendance/csv')
def export_attendance_csv(
    classroom_id: int,
    db: DB,
    teacher: CurrentTeacher,
    from_date: date | None = None,
    to_date: date | None = None,
) -> Response:
    validate_date_range(from_date, to_date)
    cls = classroom(db, classroom_id, teacher.id)
    report = build_classroom_attendance_report(db, cls, teacher.id, from_date, to_date)
    csv_content = render_attendance_csv(report)
    headers = {
        'Content-Disposition': f'attachment; filename="asistencia_salon_{classroom_id}.csv"',
    }
    return Response(
        content=csv_content.encode('utf-8'),
        media_type='text/csv; charset=utf-8',
        headers=headers,
    )
