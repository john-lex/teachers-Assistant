# Backend — API REST en Python (FastAPI)

## 1. Responsabilidad del Entorno
Centralizar el **100 % de la lógica de negocio, persistencia relacional, seguridad (ISO 27001) y validaciones** de **Teacher Assistant** mediante una API REST pura (`/api/v1`) consumida por el cliente Web (`web-react/`) y los clientes Móvil y Escritorio (`client-kotlin-multiplatform/`).

---

## 2. Stack Tecnológico
- **Lenguaje:** Python 3.11+
- **Framework API:** FastAPI + Uvicorn + Pydantic v2
- **ORM y Base de Datos:** SQLAlchemy 2.0 + SQLite (desarrollo) / PostgreSQL (producción)
- **Seguridad:** `PyJWT`, `bcrypt`, `CORSMiddleware` con orígenes explícitos
- **Calidad y Pruebas:** `pytest`, `pytest-cov`, `httpx`, `flake8`, `radon`, `pip-audit`

---

## 3. Modelo de Datos Relacional Actual (7 Tablas)

El esquema está centrado en el docente (`teachers`), garantizando aislamiento de datos mediante `teacher_id` y relación muchos-a-muchos entre salones y estudiantes (`enrollments`).

| # | Modelo / Tabla | Campos Principales | Restricciones de Integridad |
| :-: | :--- | :--- | :--- |
| **1** | `Teacher` (`teachers`) | `id`, `name`, `email`, `password_hash`, `active` | `email` único; contraseña hasheada con `bcrypt`. |
| **2** | `Student` (`students`) | `id`, `teacher_id` (FK), `first_name`, `last_name`, `email`, `document_number`, `created_at` | Único `(teacher_id, email)` y `(teacher_id, document_number)`. |
| **3** | `Classroom` (`classrooms`) | `id`, `teacher_id` (FK), `name`, `grade`, `description`, `active` | Representa un grupo/clase del docente (ej. *Matemáticas 9A*). |
| **4** | `Enrollment` (`enrollments`) | `classroom_id` (FK, PK), `student_id` (FK, PK) | Relación N:M entre `classrooms` y `students` con `ON DELETE CASCADE`. |
| **5** | `Attendance` (`attendance`) | `id`, `classroom_id` (FK), `student_id` (FK), `day` (`Date`), `status`, `notes` | Único `(classroom_id, student_id, day)`; `CHECK status IN ('PRESENT','ABSENT','LATE','EXCUSED')`. |
| **6** | `Material` (`materials`) | `id`, `classroom_id` (FK), `title`, `description`, `url`, `content`, `created_at` | `ON DELETE CASCADE` al eliminar el salón; `url` validada (`http://` o `https://`). |
| **7** | `Task` (`tasks`) | `id`, `teacher_id` (FK), `title`, `due_date`, `completed` | Agenda de tareas y entregas pendientes del docente. |

---

## 4. Proceso de Flujo del Backend (Arquitectura en Capas)

Cada petición HTTP sigue estrictamente 4 capas para cumplir con **Código Limpio** y **ISO 25010 (Mantenibilidad)**:

```text
Cliente (Web / Kotlin)
   │  HTTP JSON + Authorization: Bearer <JWT>
   ▼
1. Routers (app/api/v1/)      -> Valida rutas, parámetros y dependencia get_current_teacher
   ▼
2. Schemas (app/schemas/)     -> Valida entrada/salida con Pydantic v2 (sin exponer password_hash)
   ▼
3. Services (app/services/)   -> Ejecuta reglas de negocio, propiedad (teacher_id) y transacciones
   ▼
4. Models (app/models/)       -> Persistencia en BD vía SQLAlchemy 2.0
```

---

## 5. Catálogo de Endpoints (`/api/v1`)

> **Regla ISO 27001:** Todos los endpoints con 🔒 exigen `Authorization: Bearer <token>` y validan que el recurso pertenezca al `teacher_id` autenticado. Si el recurso pertenece a otro docente, retornar `403 Forbidden` o `404 Not Found`.

### A. Salud, Autenticación y Resumen
| Método | Endpoint | Auth | Descripción |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/health` | Pública | Verifica disponibilidad del servidor y conexión a BD. |
| `POST` | `/api/v1/auth/register` | Pública | Registra un `Teacher` (valida email único y guarda `password_hash` con `bcrypt`). |
| `POST` | `/api/v1/auth/login` | Pública | Valida credenciales y retorna JWT (`access_token`) + datos del docente. |
| `GET` | `/api/v1/auth/me` | 🔒 | Retorna el perfil del docente autenticado (`id`, `name`, `email`, `active`). |
| `GET` | `/api/v1/dashboard/summary` | 🔒 | Contadores dinámicos: total de `classrooms` activos, `students`, `tasks` pendientes y próximas entregas. |

### B. Estudiantes (`students`)
| Método | Endpoint | Auth | Descripción |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/students` | 🔒 | Lista estudiantes del docente. Filtros opcionales: `?search=` (nombre, apellido o documento) y `?classroom_id=`. |
| `POST` | `/api/v1/students` | 🔒 | Crea estudiante (`first_name`, `last_name`, `email`, `document_number?`). Valida unicidad por docente. |
| `GET` | `/api/v1/students/{id}` | 🔒 | Detalle de un estudiante del docente. |
| `PUT` | `/api/v1/students/{id}` | 🔒 | Actualiza datos del estudiante. |
| `DELETE` | `/api/v1/students/{id}` | 🔒 | Elimina estudiante (y en cascada sus inscripciones y asistencias). |
| `GET` | `/api/v1/students/{id}/summary` | 🔒 | Ficha consolidada: salones inscritos y conteo de `PRESENT`, `ABSENT`, `LATE`, `EXCUSED`. |

### C. Salones / Clases (`classrooms`) e Inscripciones (`enrollments`)
| Método | Endpoint | Auth | Descripción |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/classrooms` | 🔒 | Lista salones del docente (filtro opcional `?active=true`). |
| `POST` | `/api/v1/classrooms` | 🔒 | Crea salón (`name`, `grade`, `description?`). |
| `GET` | `/api/v1/classrooms/{id}` | 🔒 | Detalle de un salón y cantidad de estudiantes inscritos. |
| `PUT` | `/api/v1/classrooms/{id}` | 🔒 | Actualiza `name`, `grade`, `description` o `active`. |
| `DELETE` | `/api/v1/classrooms/{id}` | 🔒 | Elimina salón (o desactiva con `active=false`). |
| `GET` | `/api/v1/classrooms/{id}/students` | 🔒 | Lista los estudiantes inscritos (`enrollments`) en ese salón. |
| `POST` | `/api/v1/classrooms/{id}/enrollments` | 🔒 | Inscribe uno o varios estudiantes (`student_id`) en el salón verificando que ambos pertenezcan al mismo docente. |
| `DELETE` | `/api/v1/classrooms/{id}/enrollments/{student_id}` | 🔒 | Retira un estudiante del salón. |

### D. Control de Asistencia (`attendance`)
| Método | Endpoint | Auth | Descripción |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/attendance` | 🔒 | Consulta por `?classroom_id=&day=YYYY-MM-DD` (planilla del día) o por `?student_id=&from_date=&to_date=` (historial). |
| `POST` | `/api/v1/attendance/batch` | 🔒 | Guarda o actualiza (*upsert*) en una transacción la lista de asistencia de un `classroom_id` en un `day` (`records: [{ student_id, status, notes? }]`). |
| `PATCH` | `/api/v1/attendance/{id}` | 🔒 | Corrige `status` (`PRESENT`, `ABSENT`, `LATE`, `EXCUSED`) o `notes` de un registro puntual. |

### E. Material de Estudio (`materials`)
| Método | Endpoint | Auth | Descripción |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/materials` | 🔒 | Lista materiales filtrados por `?classroom_id=`. |
| `POST` | `/api/v1/materials` | 🔒 | Crea material (`classroom_id`, `title`, `description?`, `url?`, `content?`). Valida que `url` inicie con `http://` o `https://`. |
| `PUT` | `/api/v1/materials/{id}` | 🔒 | Edita título, descripción, enlace o contenido. |
| `DELETE` | `/api/v1/materials/{id}` | 🔒 | Elimina material. |

### F. Tareas y Entregas del Docente (`tasks`)
| Método | Endpoint | Auth | Descripción |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/tasks` | 🔒 | Lista tareas ordenadas por `due_date`. Filtro opcional `?completed=true|false`. |
| `POST` | `/api/v1/tasks` | 🔒 | Crea tarea (`title`, `due_date?`). |
| `PATCH` | `/api/v1/tasks/{id}` | 🔒 | Actualiza `title`, `due_date` o alterna `completed` (`true`/`false`). |
| `DELETE` | `/api/v1/tasks/{id}` | 🔒 | Elimina tarea. |

---

## 6. Estructura Interna Recomendada
```text
backend-python/
├── app/
│   ├── main.py              # FastAPI(), CORSMiddleware, registro de routers
│   ├── seed.py              # Crea docente demo, salones, estudiantes, inscripciones y tareas
│   ├── core/                # config.py, database.py, security.py, dependencies.py
│   ├── models/              # Teacher, Student, Classroom, Enrollment, Attendance, Material, Task
│   ├── schemas/             # Schemas Pydantic v2 (Create, Update, Response)
│   ├── services/            # Lógica de negocio pura (sin dependencias HTTP)
│   └── api/v1/              # Routers REST organizados por entidad
├── tests/                   # Pruebas unitarias e integración (pytest + httpx)
├── .flake8                  # max-line-length = 100
├── .env.example             # SECRET_KEY, DATABASE_URL, CORS_ORIGINS
└── requirements.txt
```

---

## 7. Checklist de Calidad e ISO del Backend
- **ISO 9001 (Proceso):** Trabajo por ramas (`feature/py-*`) y Pull Requests revisados hacia `develop`.
- **ISO 27001 (Seguridad):**
  - `CORSMiddleware` restringido a los orígenes configurados en `.env` (ej. `http://localhost:5173`).
  - Nunca devolver `password_hash` en ninguna respuesta JSON.
  - Validar siempre `teacher_id == current_teacher.id` antes de leer, editar o borrar cualquier registro.
  - Validar esquema `http://` o `https://` en `Material.url` para prevenir XSS en clientes Web.
- **ISO 25010 (Producto):** Respuestas HTTP coherentes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409` en duplicados de `UniqueConstraint`).
- **ISO 29119 (Pruebas):** Cobertura mínima **>= 80 %** en `app/services/`, validando casos exitosos, estados inválidos de `Attendance`, duplicados y bloqueo entre docentes (`403`).

---

## 8. Comandos de Ejecución y Evidencias (`docs/`)
```bash
# 1. Instalar entorno y dependencias
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1 | Git Bash: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

# 2. Poblar datos iniciales y levantar servidor visible en red local
python -m app.seed
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 3. Evidencia Clean Code (Cap. 2.2)
flake8 app/ tests/ > ../docs/clean-code/python_flake8_antes.txt

# 4. Evidencia Métricas de Producto (Cap. 2.4)
radon cc app/ -s -a > ../docs/metricas/python_radon_cc.txt
radon mi app/ -s > ../docs/metricas/python_radon_mi.txt

# 5. Pruebas Unitarias y Cobertura ISO 29119 (Cap. 2.4)
pytest --cov=app --cov-report=term-missing --cov-report=html:../docs/metricas/cov-python

# 6. Auditoría de Dependencias ISO 27001 (Cap. 2.3)
pip-audit > ../docs/iso/security_audit_python.txt
```