import httpx
from fastapi import HTTPException
from app.config import settings
from app.schemas import AIRequest, AIResponse


def generate_material(body: AIRequest) -> AIResponse:
    cfg = settings()
    if not cfg.openai_enabled or not cfg.openai_api_key or not cfg.openai_model:
        raise HTTPException(503, 'IA deshabilitada o sin configuración')
    # No se consulta ni se envía ninguna tabla de estudiantes.
    payload = {'model': cfg.openai_model, 'store': False, 'max_output_tokens': 1200,
               'instructions': 'Eres un asistente para profesores. Genera un borrador pedagógico con objetivos, '
               'explicación, actividad y evaluación. No solicites datos personales. Evita contenido inadecuado '
               'para menores. El docente debe revisar el resultado antes de utilizarlo.',
               'input': f'Tema: {body.topic}\nGrado: {body.grade}\nDuración: {body.minutes} minutos'}
    try:
        response = httpx.post('https://api.openai.com/v1/responses', json=payload,
                              headers={'Authorization': f'Bearer {cfg.openai_api_key}'}, timeout=45)
        response.raise_for_status()
        data = response.json()
        if data.get('status') != 'completed':
            raise ValueError('Respuesta incompleta')
        text = '\n'.join(c['text'] for item in data.get('output', []) if item.get('type') == 'message'
                         for c in item.get('content', []) if c.get('type') == 'output_text').strip()
        if not text:
            raise ValueError('Respuesta vacía')
    except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError):
        raise HTTPException(502, 'No fue posible generar material de estudio') from None
    return AIResponse(content=text)
