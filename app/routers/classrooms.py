from fastapi import APIRouter, Response
from sqlalchemy import select
from app.models import Classroom, Enrollment, Student
from app.schemas import ClassroomIn, ClassroomOut, StudentOut
from app.security import DB, CurrentTeacher
from app.services.common import classroom, student, commit

router = APIRouter(prefix='/classrooms', tags=['Clases'])


@router.get('', response_model=list[ClassroomOut])
def list_classrooms(db: DB, teacher: CurrentTeacher, include_archived: bool = False):
    stmt = select(Classroom).where(Classroom.teacher_id == teacher.id)
    if not include_archived:
        stmt = stmt.where(Classroom.active.is_(True))
    return db.scalars(stmt.order_by(Classroom.id)).all()


@router.post('', response_model=ClassroomOut, status_code=201)
def create_classroom(body: ClassroomIn, db: DB, teacher: CurrentTeacher):
    item = Classroom(teacher_id=teacher.id, **body.model_dump())
    db.add(item)
    commit(db)
    return item


@router.get('/{classroom_id}', response_model=ClassroomOut)
def get_classroom(classroom_id: int, db: DB, teacher: CurrentTeacher):
    return classroom(db, classroom_id, teacher.id)


@router.put('/{classroom_id}', response_model=ClassroomOut)
def update_classroom(classroom_id: int, body: ClassroomIn, db: DB, teacher: CurrentTeacher):
    item = classroom(db, classroom_id, teacher.id, active=True)
    for key, value in body.model_dump().items():
        setattr(item, key, value)
    commit(db)
    return item


@router.delete('/{classroom_id}', status_code=204)
def archive_classroom(classroom_id: int, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id).active = False
    commit(db)
    return Response(status_code=204)


@router.get('/{classroom_id}/students', response_model=list[StudentOut])
def roster(classroom_id: int, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id)
    return db.scalars(select(Student).join(Enrollment, Student.id == Enrollment.student_id)
                      .where(Enrollment.classroom_id == classroom_id, Student.teacher_id == teacher.id)
                      .order_by(Student.first_name, Student.id)).all()


@router.put('/{classroom_id}/students/{student_id}', status_code=204)
def enroll(classroom_id: int, student_id: int, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id, active=True)
    student(db, student_id, teacher.id)
    if db.get(Enrollment, (classroom_id, student_id)) is None:
        db.add(Enrollment(classroom_id=classroom_id, student_id=student_id))
        commit(db)
    return Response(status_code=204)


@router.delete('/{classroom_id}/students/{student_id}', status_code=204)
def unenroll(classroom_id: int, student_id: int, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id, active=True)
    student(db, student_id, teacher.id)
    item = db.get(Enrollment, (classroom_id, student_id))
    if item:
        db.delete(item)
        commit(db)
    return Response(status_code=204)
