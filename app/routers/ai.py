from fastapi import APIRouter
from app.schemas import AIRequest, AIResponse
from app.security import CurrentTeacher
from app.services.ai import generate_material

router = APIRouter(prefix='/ai', tags=['Asistente docente IA'])


@router.post('/materials', response_model=AIResponse)
def ai_material(body: AIRequest, teacher: CurrentTeacher):
    return generate_material(body)
