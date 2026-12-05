from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.config import settings
from app.security import DB
from app.routers import auth, students, classrooms, attendance, materials, dashboard, ai

app = FastAPI(title='Teachers API', version='1.0.0', description='Backend para Teacher Assistant')
app.add_middleware(CORSMiddleware, allow_origins=settings().cors_origins,
                   allow_methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
                   allow_headers=['Authorization', 'Content-Type'])
for module in (auth, students, classrooms, attendance, materials, dashboard, ai):
    app.include_router(module.router, prefix='/api')


@app.get('/api/health', tags=['Estado'])
def health(db: DB):
    try:
        db.execute(text('SELECT 1'))
    except SQLAlchemyError:
        raise HTTPException(503, 'Base de datos no disponible') from None
    return {'status': 'UP'}


@app.exception_handler(RequestValidationError)
def validation_error(request: Request, exc: RequestValidationError):
    # No devolver contraseñas, documentos ni otros valores de entrada.
    details = [{'loc': error['loc'], 'msg': error['msg'], 'type': error['type']}
               for error in exc.errors()]
    return JSONResponse(status_code=422, content={'detail': details})
