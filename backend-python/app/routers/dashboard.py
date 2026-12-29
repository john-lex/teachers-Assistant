from fastapi import APIRouter, Response
from sqlalchemy import func, select
from app.models import Classroom, Student, Task
from app.schemas import Dashboard, TaskIn, TaskOut
from app.security import CurrentTeacher, DB
from app.services.common import apply_updates, commit, owned

router = APIRouter(tags=['Panel y pendientes'])


@router.get('/dashboard', response_model=Dashboard)
def dashboard(db: DB, teacher: CurrentTeacher):
    classes = db.scalar(
        select(func.count(Classroom.id)).where(
            Classroom.teacher_id == teacher.id,
            Classroom.active.is_(True),
        )
    )
    students = db.scalar(
        select(func.count(Student.id)).where(Student.teacher_id == teacher.id)
    )
    pending = db.scalar(
        select(func.count(Task.id)).where(
            Task.teacher_id == teacher.id,
            Task.completed.is_(False),
        )
    )
    return Dashboard(teacher_name=teacher.name, classes=classes, students=students, pending=pending)


@router.get('/tasks', response_model=list[TaskOut])
def list_tasks(db: DB, teacher: CurrentTeacher, completed: bool | None = None):
    stmt = select(Task).where(Task.teacher_id == teacher.id)
    if completed is not None:
        stmt = stmt.where(Task.completed == completed)
    return db.scalars(stmt.order_by(Task.id.desc())).all()


@router.post('/tasks', response_model=TaskOut, status_code=201)
def create_task(body: TaskIn, db: DB, teacher: CurrentTeacher):
    item = Task(teacher_id=teacher.id, **body.model_dump())
    db.add(item)
    commit(db)
    return item


@router.put('/tasks/{task_id}', response_model=TaskOut)
def update_task(task_id: int, body: TaskIn, db: DB, teacher: CurrentTeacher):
    item = owned(db, Task, task_id, teacher.id)
    apply_updates(item, body.model_dump())
    commit(db)
    return item


@router.delete('/tasks/{task_id}', status_code=204)
def delete_task(task_id: int, db: DB, teacher: CurrentTeacher):
    db.delete(owned(db, Task, task_id, teacher.id))
    commit(db)
    return Response(status_code=204)
