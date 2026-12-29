from typing import Any
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.models import Classroom, Student


def owned(db: Session, model: Any, item_id: int, teacher_id: int) -> Any:
    item = db.scalar(select(model).where(model.id == item_id, model.teacher_id == teacher_id))
    if item is None:
        raise HTTPException(404, 'Recurso no encontrado')
    return item


def classroom(db: Session, item_id: int, teacher_id: int, active: bool = False) -> Classroom:
    item = owned(db, Classroom, item_id, teacher_id)
    if active and not item.active:
        raise HTTPException(409, 'Clase archivada')
    return item


def student(db: Session, item_id: int, teacher_id: int) -> Student:
    return owned(db, Student, item_id, teacher_id)


def apply_updates(item: Any, data: dict[str, Any]) -> None:
    for key, value in data.items():
        setattr(item, key, value)


def commit(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409,
            'El registro está duplicado o tiene datos relacionados',
        ) from None
