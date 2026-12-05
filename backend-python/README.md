# Backend — API REST Pura en Python (FastAPI)

## 1. Responsabilidad del Entorno
Centralizar el **100 % de la lógica de negocio, persistencia relacional multi-colegio, seguridad y auditoría** mediante una API REST pura (`/api/v1`) consumida en igualdad de condiciones por:
- **Web SPA** (`web-react/`)
- **App de Escritorio** (`client-kotlin-multiplatform/` JVM)
- **App Móvil Android** (`client-kotlin-multiplatform/` Android)

No sirve plantillas HTML ni Jinja2; toda comunicación es JSON tipado y validado con Pydantic v2.

---

## 2. Stack Tecnológico
- **Runtime:** Python 3.11+
- **API:** FastAPI + Uvicorn + Pydantic v2 (`pydantic-settings`)
- **Base de Datos:** SQLAlchemy 2.0 + SQLite (desarrollo local) / PostgreSQL (producción)
- **Seguridad:** `PyJWT`, `bcrypt`, `CORSMiddleware` estricto
- **Calidad y Auditoría:** `pytest`, `pytest-cov`, `httpx`, `flake8`, `radon`, `pip-audit`

---

## 3. Modelo de Datos Relacional Multi-Colegio (10 Tablas)

| # | Tabla | Campos Clave y Reglas de Negocio |
| :---: | :--- | :--- |
| 1 | `users` | `id`, `full_name`, `email` (unique), `password_hash` (bcrypt), `role` (`DOCENTE`/`ADMIN`), `is_active`, `created_at` |
| 2 | `institutions` | `id`, `teacher_id` (FK), `name`, `shift` (`MANANA`/`TARDE`/`UNICA`), `scale_min` (`Decimal`), `scale_max` (`Decimal`), `passing_score` (`Decimal`), `color_hex` |
| 3 | `courses` | `id`, `institution_id` (FK), `name` (ej. `5B`, `9A`), `level` (`PRIMARIA`/`SECUNDARIA`), `academic_year` |
| 4 | `subjects` | `id`, `course_id` (FK), `teacher_id` (FK), `name` (ej. `Matemáticas`), `weekly_hours` |
| 5 | `students` | `id`, `course_id` (FK), `document_number` (unique por curso), `full_name`, `guardian_name`, `guardian_phone`, `notes` |
| 6 | `attendance` | `id`, `student_id` (FK), `subject_id` (FK), `attendance_date`, `status` (`PRESENTE`/`AUSENTE`/`TARDE`/`EXCUSADO`), `observation` (unique: `student_id + subject_id + attendance_date`) |
| 7 | `grades` | `id`, `student_id` (FK), `subject_id` (FK), `period` (`1..4`), `score` (`Decimal`), `performance_level` (`BAJO`/`BASICO`/`ALTO`/`SUPERIOR`), `updated_at` (unique: `student_id + subject_id + period`) |
| 8 | `deliverables` | `id`, `teacher_id` (FK), `institution_id` (FK nullable), `title`, `description`, `category` (`ENTREGA_COLEGIO`/`CLASE`/`REUNION`), `due_date`, `priority` (`ALTA`/`MEDIA`/`BAJA`), `status` (`PENDIENTE`/`EN_PROGRESO`/`ENTREGADO`) |
| 9 | `study_materials` | `id`, `subject_id` (FK), `title`, `description`, `resource_url` (solo `http://` o `https://`), `created_at` |
| 10 | `audit_logs` | `id`, `table_name`, `record_id`, `action` (`CREATE`/`UPDATE`/`DELETE`), `previous_value` (JSON), `new_value` (JSON), `performed_by` (FK), `performed_at` |

---

## 4. Catálogo Completo de Endpoints (`/api/v1`)

> **Regla de Seguridad (ISO 27001):** Todos los endpoints marcados con 🔒 exigen `Authorization: Bearer <token>` (o cookie `HttpOnly` en Web) y verifican que el recurso pertenezca al `teacher_id` autenticado. Si intenta acceder a datos de otro docente, retornar `403 Forbidden` o `404 Not Found`.

### A. Salud y Autenticación
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/health` | Pública | Verifica estado del servidor y conexión a BD (`{"status": "ok"}`). |
| `POST` | `/api/v1/auth/register` | Pública | Registra un nuevo docente (valida email único y política de contraseña). |
| `POST` | `/api/v1/auth/login` | Pública | Valida credenciales (`bcrypt`) y retorna `access_token` (JWT con expiración), `token_type` y perfil del docente. |
| `POST` | `/api/v1/auth/logout` | 🔒 | Limpia cookie de sesión (si aplica en Web) y confirma cierre. |
| `GET` | `/api/v1/auth/me` | 🔒 | Retorna el perfil del docente autenticado (`id`, `full_name`, `email`, `role`). |

### B. Dashboard Diario
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/dashboard/summary` | 🔒 | Query opcional `?institution_id=`. Retorna: `institutions_count`, `classes_count`, `students_count`, `pending_deliverables_count`, `today_attendance_rate` y `upcoming_deliverables[]` (top 5 próximas entregas). |

### C. Gestión Multi-Colegio (`institutions`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/institutions` | 🔒 | Lista todos los colegios del docente autenticado. |
| `POST` | `/api/v1/institutions` | 🔒 | Crea un colegio (valida `scale_min < passing_score <= scale_max`). |
| `GET` | `/api/v1/institutions/{id}` | 🔒 | Detalle de un colegio con conteo de cursos y estudiantes. |
| `PUT` | `/api/v1/institutions/{id}` | 🔒 | Actualiza nombre, jornada, escala numérica o color identificador. |
| `DELETE` | `/api/v1/institutions/{id}` | 🔒 | Elimina colegio (valida integridad o solicita confirmación si tiene cursos). |

### D. Cursos y Asignaturas (`courses` y `subjects`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/courses` | 🔒 | Lista cursos. Filtro opcional `?institution_id=&academic_year=`. |
| `POST` | `/api/v1/courses` | 🔒 | Crea curso asociado a un colegio del docente. |
| `PUT` | `/api/v1/courses/{id}` | 🔒 | Edita nombre, nivel (`PRIMARIA`/`SECUNDARIA`) o año. |
| `DELETE` | `/api/v1/courses/{id}` | 🔒 | Elimina curso del docente. |
| `GET` | `/api/v1/subjects` | 🔒 | Lista asignaturas. Filtro opcional `?institution_id=&course_id=`. |
| `POST` | `/api/v1/subjects` | 🔒 | Crea asignatura dentro de un curso. |
| `PUT` | `/api/v1/subjects/{id}` | 🔒 | Actualiza nombre o intensidad horaria. |
| `DELETE` | `/api/v1/subjects/{id}` | 🔒 | Elimina asignatura. |

### E. Estudiantes (`students`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/students` | 🔒 | Lista estudiantes. Filtros: `?institution_id=&course_id=&search=`. |
| `POST` | `/api/v1/students` | 🔒 | Registra estudiante en un curso del docente. |
| `GET` | `/api/v1/students/{id}` | 🔒 | Detalle completo de un estudiante. |
| `PUT` | `/api/v1/students/{id}` | 🔒 | Actualiza datos personales, acudiente u observaciones pedagógicas. |
| `DELETE` | `/api/v1/students/{id}` | 🔒 | Elimina estudiante del curso. |
| `GET` | `/api/v1/students/{id}/summary` | 🔒 | Ficha consolidada: notas por asignatura/periodo, promedio general y conteo de `PRESENTE`/`AUSENTE`/`TARDE`/`EXCUSADO`. |

### F. Control de Asistencia (`attendance`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/attendance` | 🔒 | Consulta historial por `?subject_id=&date=` (planilla del día) o `?student_id=&from_date=&to_date=`. |
| `POST` | `/api/v1/attendance/batch` | 🔒 | Guarda o actualiza (upsert) la lista completa de asistencia de una asignatura en una fecha en una sola transacción. |
| `PATCH` | `/api/v1/attendance/{id}` | 🔒 | Corrige un registro puntual de asistencia o agrega excusa/observación. |

### G. Calificaciones con Auditoría (`grades`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/grades` | 🔒 | Planilla filtrada por `?subject_id=&period=` (o `?student_id=`). |
| `PUT` | `/api/v1/grades` | 🔒 | Registra o actualiza 1 nota (`Decimal`). Valida contra `scale_min..scale_max` del colegio, calcula `performance_level` y graba en `audit_logs` dentro de la misma transacción. |
| `PUT` | `/api/v1/grades/batch` | 🔒 | Guarda múltiples notas de una planilla en lote con auditoría individual por cada cambio. |

### H. Calendario y Entregas al Colegio (`deliverables`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/deliverables` | 🔒 | Lista agenda ordenada por `due_date`. Filtros: `?institution_id=&status=&category=&from_date=&to_date=`. |
| `POST` | `/api/v1/deliverables` | 🔒 | Crea entrega institucional, actividad de clase o reunión (asociable a un colegio o general). |
| `PATCH` | `/api/v1/deliverables/{id}` | 🔒 | Actualiza datos o cambia estado (`PENDIENTE` -> `EN_PROGRESO` -> `ENTREGADO`) registrando evento en `audit_logs`. |
| `DELETE` | `/api/v1/deliverables/{id}` | 🔒 | Elimina entrega y registra en `audit_logs`. |

### I. Material de Estudio (`study_materials`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/materials` | 🔒 | Lista recursos. Filtros: `?institution_id=&subject_id=`. |
| `POST` | `/api/v1/materials` | 🔒 | Registra material validando estrictamente URL `http://` o `https://` (prevención XSS). |
| `DELETE` | `/api/v1/materials/{id}` | 🔒 | Elimina recurso. |

### J. Reportes Institucionales y Auditoría (`reports` y `audit_logs`)
| Método | Endpoint | Auth | Descripción / Contrato |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/v1/reports/institution/{id}` | 🔒 | Resumen consolidado del colegio por `?period=` (promedios por curso, alertas de reprobación y fallas). |
| `GET` | `/api/v1/reports/institution/{id}/export` | 🔒 | Descarga archivo `.csv` (`?format=csv&type=grades|attendance&period=1`) listo para entregar al colegio. |
| `GET` | `/api/v1/audit-logs` | 🔒 | Historial inmutable paginado de cambios del docente (`?table_name=&limit=50`). Solo lectura (`GET`). |

---

## 5. Estructura de Carpetas Recomendada
```text
backend-python/
├── app/
│   ├── main.py              # FastAPI(), CORSMiddleware, manejadores globales de error
│   ├── seed.py              # Crea docente demo con 2 colegios y datos realistas
│   ├── core/                # config.py, database.py, security.py, dependencies.py
│   ├── models/              # 10 modelos ORM SQLAlchemy
│   ├── schemas/             # Validadores Pydantic v2 (entrada/salida)
│   ├── services/            # Lógica pura: GradeService, AttendanceService, AuditService, ReportService
│   └── api/v1/              # Routers HTTP limpios (sin SQL directo)
├── tests/                   # Pruebas unitarias e integración (pytest + httpx)
├── .flake8                  # max-line-length = 100
├── .env.example             # SECRET_KEY, DATABASE_URL, CORS_ORIGINS
└── requirements.txt
```

---

## 6. Buenas Prácticas y Checklist ISO del Backend
- **Arquitectura en capas (Clean Code):** `api/v1/` solo valida HTTP y llama a `services/`; `services/` ejecuta las reglas y escribe vía `models/`. Complejidad ciclomática objetivo: `<= 10` (grado A/B en `radon`).
- **Precisión numérica:** Usar `Decimal` para `score`, `scale_min`, `scale_max` y `passing_score` (nunca `float`).
- **ISO 27001 (Seguridad):**
  - `CORSMiddleware` configurado únicamente con orígenes explícitos desde `.env` (ej. `http://localhost:5173`), nunca `*` con credenciales.
  - Contraseñas hasheadas con `bcrypt`, JWT con algoritmo `HS256` y expiración corta (ej. 60 min), secretos nunca en el repositorio.
  - Validación de propiedad en cada consulta (`WHERE teacher_id = current_user.id`).
  - Transacciones atómicas: si falla la inserción en `audit_logs`, se hace `rollback` de la nota.
- **ISO 25010 (Calidad):** Respuestas de error homogéneas (`{"detail": "mensaje claro", "code": "ERR_..."}`) y tiempo de respuesta `< 300 ms`.
- **ISO 29119 (Pruebas):** Cobertura mínima **>= 80 %** en `app/services/`, incluyendo casos felices, notas fuera de rango, intento de acceso a datos de otro docente (`403`) y verificación de escritura en `audit_logs`.

---

## 7. Comandos de Ejecución y Generación de Evidencias (`docs/`)
```bash
# 1. Crear entorno virtual e instalar dependencias
python -m venv .venv
# PowerShell: .venv\Scripts\Activate.ps1 | Git Bash: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

# 2. Poblar base de datos (2 colegios demo) y levantar servidor visible en red local
python -m app.seed
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 3. Evidencia Clean Code (Cap. 2.2) -> docs/clean-code/
flake8 app/ tests/ > ../docs/clean-code/python_flake8_despues.txt

# 4. Evidencia Métricas de Producto (Cap. 2.4) -> docs/metricas/
radon cc app/ -s -a > ../docs/metricas/python_radon_cc.txt
radon mi app/ -s > ../docs/metricas/python_radon_mi.txt

# 5. Evidencia Pruebas y Cobertura ISO 29119 (Cap. 2.4) -> docs/metricas/
pytest --cov=app --cov-report=term-missing --cov-report=html:../docs/metricas/cov-python

# 6. Evidencia Seguridad de Dependencias ISO 27001 (Cap. 2.3) -> docs/iso/
pip-audit > ../docs/iso/security_audit_python.txt
```