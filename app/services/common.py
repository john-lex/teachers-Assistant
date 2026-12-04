from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from app.models import Classroom, Student


def owned(db, model, item_id, teacher_id):
    item = db.scalar(select(model).where(model.id == item_id, model.teacher_id == teacher_id))
    if item is None:
        raise HTTPException(404, 'Recurso no encontrado')
    return item


def classroom(db, item_id, teacher_id, active=False):
    item = owned(db, Classroom, item_id, teacher_id)
    if active and not item.active:
        raise HTTPException(409, 'Clase archivada')
    return item


def student(db, item_id, teacher_id):
    return owned(db, Student, item_id, teacher_id)


def commit(db):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'El registro está duplicado o tiene datos relacionados') from None
