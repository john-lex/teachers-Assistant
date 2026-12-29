from fastapi import APIRouter, HTTPException, Response
from sqlalchemy import select
from app.models import Material
from app.schemas import MaterialIn, MaterialOut
from app.security import CurrentTeacher, DB
from app.services.common import apply_updates, classroom, commit

router = APIRouter(prefix='/classrooms/{classroom_id}/materials', tags=['Material de estudio'])


def find_material(db, classroom_id: int, material_id: int) -> Material:
    stmt = select(Material).where(
        Material.id == material_id,
        Material.classroom_id == classroom_id,
    )
    item = db.scalar(stmt)
    if item is None:
        raise HTTPException(404, 'Material no encontrado')
    return item


def _material_values(body: MaterialIn) -> dict:
    data = body.model_dump()
    data['url'] = str(body.url) if body.url else None
    return data


@router.get('', response_model=list[MaterialOut])
def list_materials(classroom_id: int, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id)
    stmt = (
        select(Material)
        .where(Material.classroom_id == classroom_id)
        .order_by(Material.id.desc())
    )
    return db.scalars(stmt).all()


@router.post('', response_model=MaterialOut, status_code=201)
def create_material(classroom_id: int, body: MaterialIn, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id, active=True)
    item = Material(classroom_id=classroom_id, **_material_values(body))
    db.add(item)
    commit(db)
    return item


@router.put('/{material_id}', response_model=MaterialOut)
def update_material(
    classroom_id: int,
    material_id: int,
    body: MaterialIn,
    db: DB,
    teacher: CurrentTeacher,
):
    classroom(db, classroom_id, teacher.id, active=True)
    item = find_material(db, classroom_id, material_id)
    apply_updates(item, _material_values(body))
    commit(db)
    return item


@router.delete('/{material_id}', status_code=204)
def delete_material(classroom_id: int, material_id: int, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id, active=True)
    db.delete(find_material(db, classroom_id, material_id))
    commit(db)
    return Response(status_code=204)
