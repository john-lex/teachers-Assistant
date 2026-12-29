import httpx
from fastapi import HTTPException
from app.config import Settings, settings
from app.schemas import AIRequest, AIResponse

_OPENAI_URL = 'https://api.openai.com/v1/responses'
_INSTRUCTIONS = (
    'Eres un asistente para profesores. Genera un borrador pedagógico con objetivos, '
    'explicación, actividad y evaluación. No solicites datos personales. Evita contenido '
    'inadecuado para menores. El docente debe revisar el resultado antes de utilizarlo.'
)


def _require_ai_config() -> Settings:
    cfg = settings()
    if not cfg.openai_enabled or not cfg.openai_api_key or not cfg.openai_model:
        raise HTTPException(503, 'IA deshabilitada o sin configuración')
    return cfg


def _build_ai_payload(body: AIRequest, model: str) -> dict:
    # No se consulta ni se envía ninguna tabla de estudiantes.
    return {
        'model': model,
        'store': False,
        'max_output_tokens': 1200,
        'instructions': _INSTRUCTIONS,
        'input': (
            f'Tema: {body.topic}\n'
            f'Grado: {body.grade}\n'
            f'Duración: {body.minutes} minutos'
        ),
    }


def _extract_output_text(data: dict) -> str:
    if data.get('status') != 'completed':
        raise ValueError('Respuesta incompleta')
    parts = [
        chunk['text']
        for item in data.get('output', [])
        if item.get('type') == 'message'
        for chunk in item.get('content', [])
        if chunk.get('type') == 'output_text'
    ]
    text = '\n'.join(parts).strip()
    if not text:
        raise ValueError('Respuesta vacía')
    return text


def generate_material(body: AIRequest) -> AIResponse:
    cfg = _require_ai_config()
    payload = _build_ai_payload(body, cfg.openai_model)
    headers = {'Authorization': f'Bearer {cfg.openai_api_key}'}
    try:
        response = httpx.post(_OPENAI_URL, json=payload, headers=headers, timeout=45)
        response.raise_for_status()
        text = _extract_output_text(response.json())
    except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError):
        raise HTTPException(502, 'No fue posible generar material de estudio') from None
    return AIResponse(content=text)
