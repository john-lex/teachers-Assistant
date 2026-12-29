from fastapi import APIRouter, Query, Response
from sqlalchemy import select, or_, func
from app.models import Student
from app.schemas import StudentIn, StudentOut
from app.security import DB, CurrentTeacher
from app.services.common import student, commit

router = APIRouter(prefix='/students', tags=['Estudiantes'])


@router.get('', response_model=list[StudentOut])
def list_students(db: DB, teacher: CurrentTeacher, search: str = Query('', max_length=150),
                  limit: int = Query(100, ge=1, le=200), offset: int = Query(0, ge=0)):
    stmt = select(Student).where(Student.teacher_id == teacher.id)
    if search.strip():
        value = search.strip().lower()
        stmt = stmt.where(or_(func.lower(Student.first_name + ' ' + Student.last_name).contains(value, autoescape=True),
                              func.lower(Student.email).contains(value, autoescape=True)))
    return db.scalars(stmt.order_by(Student.first_name, Student.last_name, Student.id).offset(offset).limit(limit)).all()


@router.post('', response_model=StudentOut, status_code=201)
def create_student(body: StudentIn, db: DB, teacher: CurrentTeacher):
    values = body.model_dump()
    values['email'] = body.email.lower()
    item = Student(teacher_id=teacher.id, **values)
    db.add(item)
    commit(db)
    return item


@router.get('/{student_id}', response_model=StudentOut)
def get_student(student_id: int, db: DB, teacher: CurrentTeacher):
    return student(db, student_id, teacher.id)


@router.put('/{student_id}', response_model=StudentOut)
def update_student(student_id: int, body: StudentIn, db: DB, teacher: CurrentTeacher):
    item = student(db, student_id, teacher.id)
    for key, value in body.model_dump().items():
        setattr(item, key, value.lower() if key == 'email' else value)
    commit(db)
    return item


@router.delete('/{student_id}', status_code=204)
def delete_student(student_id: int, db: DB, teacher: CurrentTeacher):
    db.delete(student(db, student_id, teacher.id))
    commit(db)
    return Response(status_code=204)
