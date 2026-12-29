from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from app.models import Teacher
from app.schemas import Login, LoginOut, TeacherOut
from app.security import DB, CurrentTeacher, issue_token, verify_password, hash_password

router = APIRouter(prefix='/auth', tags=['Autenticación'])
DUMMY_HASH = hash_password('dummy-not-a-valid-login')


@router.post('/login', response_model=LoginOut)
def login(body: Login, db: DB):
    teacher = db.scalar(select(Teacher).where(Teacher.email == body.email.lower()))
    valid = verify_password(body.password, teacher.password_hash if teacher else DUMMY_HASH)
    if not teacher or not valid or not teacher.active:
        raise HTTPException(401, 'Correo o contraseña incorrectos')
    return LoginOut(
        access_token=issue_token(teacher.id),
        teacher=TeacherOut.model_validate(teacher),
    )


@router.get('/me', response_model=TeacherOut)
def me(teacher: CurrentTeacher):
    return teacher
