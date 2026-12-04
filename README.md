# teachers-Assistant
# Teachers — Backend

API REST de Teacher Assistant, plataforma para la gestión académica de docentes. Construida con Python, FastAPI, SQLAlchemy y PostgreSQL. Proyecto académico en desarrollo.

## Funciones

- Inicio de sesión JWT de profesores, creados por un operador mediante CLI.
- Registro, consulta, búsqueda, edición y eliminación de estudiantes.
- Clases, inscripción de estudiantes y archivo de clases.
- Control de asistencia por clase, estudiante y fecha; registro por lote y corrección de estados.
- Material de estudio: texto o enlaces HTTP(S), sin subida de archivos.
- Tareas pendientes e indicadores calculados desde la base de datos.
- Asistente IA opcional para generar borradores de materiales para docentes. No se envían registros de estudiantes; utilizar exclusivamente temas académicos ficticios sin datos personales. No hay chat ni IA directa para menores.
- Swagger/OpenAPI, migraciones Alembic y pruebas automatizadas.

## Arquitectura

```mermaid
flowchart LR
    F[Frontend Teacher Assistant] -->|REST / JSON / JWT| A[FastAPI]
    A --> R[Routers y validaciones Pydantic]
    R --> S[Servicios y autorización]
    S --> D[(PostgreSQL)]
    R --> D
    S --> I[OpenAI opcional]
```

```text
teachers-backend/
├── app/
│   ├── main.py           # Inicio de FastAPI
│   ├── config.py         # Variables de entorno
│   ├── database.py       # Motor y sesiones SQLAlchemy
│   ├── models.py         # Entidades
│   ├── schemas.py        # DTO y validaciones
│   ├── security.py       # Contraseñas y JWT
│   ├── create_teacher.py # Creación autorizada de profesores
│   ├── routers/          # Endpoints REST por módulo
│   └── services/         # Autorización de recursos, persistencia e IA
├── migrations/          # Migraciones Alembic
├── tests/               # Pruebas de la API
├── docs/                # Contrato OpenAPI y evidencias
├── compose.yaml         # PostgreSQL local opcional
├── .env.example
├── requirements.txt
├── requirements-dev.txt
└── README.md
```

## Instalación (Windows / PowerShell)

Requisitos: Python 3.12 o 3.13, PostgreSQL 16 (o una versión compatible), Git. Docker Desktop es opcional.

1. Abre la carpeta `teachers-backend` en VS Code o PyCharm y crea un entorno virtual:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

2. Crea la base PostgreSQL. En pgAdmin, usando una cuenta administradora, ejecuta por separado (sustituye la contraseña):

```sql
CREATE ROLE teachers LOGIN PASSWORD 'TU_CONTRASENA_SEGURA';
CREATE DATABASE teachers OWNER teachers;
```

Alternativa: si tienes Docker, configura `POSTGRES_PASSWORD` en `.env` y ejecuta `docker compose up -d`. No utilices simultáneamente dos servidores en el puerto 5432. El volumen conserva los datos; cambiar la variable después de inicializarlo no cambia automáticamente la contraseña existente.

3. Edita `.env`, pega el secreto generado y configura la contraseña real. Si la contraseña tiene caracteres reservados de URL, codifícala en el `DATABASE_URL`.

```dotenv
DATABASE_URL=postgresql+psycopg://teachers:TU_CONTRASENA_SEGURA@localhost:5432/teachers
JWT_SECRET=PEGA_AQUI_EL_SECRETO_ALEATORIO_GENERADO
JWT_MINUTES=60
CORS_ORIGINS=["http://localhost:5173"]
OPENAI_ENABLED=false
OPENAI_API_KEY=
OPENAI_MODEL=
```

No publiques `.env`. El puerto PostgreSQL debe permanecer privado. Si usas Docker, deja también `POSTGRES_PASSWORD` con el valor real sin codificar en el archivo.

4. Crea las tablas y el primer profesor, sin contraseña visible en los argumentos del comando:

```powershell
alembic upgrade head
python -m app.create_teacher --name "Profesor Demo" --email profesor@example.com
```

5. Ejecuta el backend:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

En Linux/macOS, activa con `source .venv/bin/activate` y copia la configuración con `cp .env.example .env`. El resto de los comandos Python funciona igual.
