# Evidencia de Refactorización — Código Limpio (Cliente Web React)

Este documento registra un caso real de refactorización aplicado en `Front/web-react/src/` durante el cierre de calidad, evaluado bajo los cinco criterios de código limpio definidos para el proyecto: legibilidad, nomenclatura, modularidad, manejo de errores y eliminación de duplicidad.

---

## Caso Web React (TypeScript / TSX): Separación de filas de tareas y limpieza de estado muerto

### Contexto del problema
En la vista de tareas del docente (`src/pages/TasksPage.tsx`), inicialmente cada fila del listado renderizaba en el mismo componente el cálculo de urgencia por fecha (`due_date`), las etiquetas visuales de estado, el cambio de completado y las acciones de edición y borrado. Eso subía la complejidad ciclomática del componente principal y dificultaba reutilizar o probar la fila de forma aislada. Adicionalmente, en `src/components/BackendStatusBadge.tsx` había quedado código comentado tras ajustar la tarjeta de inicio de sesión, dejando estado local (`useState`) y llamadas a `/api/health` cuyo resultado ya no se mostraba en pantalla.

### Antes de la refactorización (fragmento representativo)

```tsx
// Dentro de TasksPage.tsx: lógica de cálculo visual mezclada con el listado completo
{tasks.map((task) => {
  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = !task.completed && Boolean(task.due_date && task.due_date < today);
  const isDueToday = !task.completed && task.due_date === today;

  return (
    <li key={task.id} className={styles.row}>
      <label className={styles.checkLabel}>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => void handleToggle(task)}
        />
        <span className={task.completed ? styles.doneText : undefined}>{task.title}</span>
      </label>
      {isOverdue ? <span className="badge badge-danger">Vencida</span> : null}
      {isDueToday ? <span className="badge badge-warning">Para hoy</span> : null}
      <div className={styles.actions}>
        <button type="button" onClick={() => openEdit(task)}>Editar</button>
        <button type="button" onClick={() => setDeletingTask(task)}>Eliminar</button>
      </div>
    </li>
  );
})}
```

### Después de la refactorización

Se extrajo la presentación y el cálculo del estado temporal de cada tarea al componente dedicado `src/components/TaskItemRow.tsx`, dejando `TasksPage.tsx` encargado únicamente de coordinar las peticiones al servicio `tasksService` y controlar los modales:

```tsx
// src/components/TaskItemRow.tsx: responsabilidad única para representar una fila de tarea
export function TaskItemRow({ task, busy, onToggle, onEdit, onDelete }: TaskItemRowProps) {
  const urgency = getTaskUrgency(task);

  return (
    <li className={styles.item}>
      <div className={styles.main}>
        <input
          id={`task-check-${task.id}`}
          type="checkbox"
          checked={task.completed}
          disabled={busy}
          onChange={() => onToggle(task)}
        />
        <label htmlFor={`task-check-${task.id}`} className={task.completed ? styles.completed : styles.title}>
          {task.title}
        </label>
        {urgency ? <span className={urgency.className}>{urgency.label}</span> : null}
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={() => onEdit(task)} disabled={busy}>
          Editar
        </button>
        <button type="button" onClick={() => onDelete(task)} disabled={busy}>
          Eliminar
        </button>
      </div>
    </li>
  );
}
```

Y en `src/components/BackendStatusBadge.tsx` se eliminaron los bloques comentados y la petición innecesaria cuando el cliente opera conectado a la API real:

```tsx
import { env } from '../config/env';

export function BackendStatusBadge() {
  if (!env.useMock) {
    return null;
  }

  return (
    <span className="badge" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
      Modo Mock
    </span>
  );
}
```

### Evaluación bajo los 5 criterios de Código Limpio

1. **Legibilidad:** El ciclo principal de `TasksPage.tsx` pasó de anidar condicionales de fechas y botones a delegar en `<TaskItemRow />`, reduciendo las ramas de lectura por función.
2. **Nomenclatura:** Funciones auxiliares como `getTaskUrgency` y propiedades explícitas (`onToggle`, `onEdit`, `onDelete`) comunican qué hace cada bloque sin necesidad de comentarios aclaratorios.
3. **Modularidad:** Todas las funciones del módulo web quedaron dentro del umbral de ESLint (`complexity <= 10`), alcanzando una complejidad ciclomática media de `2,26` en las `443` funciones evaluadas.
4. **Manejo de errores:** Los errores de red o validación HTTP siguen centralizados en `apiClient.ts` (`ApiClientError`) y se presentan mediante `ErrorView` y alertas accesibles (`role="alert"`), sin capturar excepciones silenciosas en componentes hijos.
5. **Cero duplicidad y cero código muerto:** Se eliminó el código comentado en `BackendStatusBadge.tsx` y se reutilizaron los validadores comunes de `src/utils/validators.ts`, dejando `pnpm lint` con `0` errores y `0` advertencias (`docs/clean-code/web_eslint_despues.txt`).

---

## Caso Backend Python (FastAPI / SQLAlchemy): Descomposición de `save_attendance` y `generate_material`

### Contexto del problema
En el backend (`backend-python/app/`), dos funciones concentraban varias responsabilidades distintas dentro del mismo bloque:
- `save_attendance` en `app/routers/attendance.py` validaba la pertenencia de la clase, comprobaba que todos los estudiantes estuvieran inscritos, consultaba los registros previos del día y ejecutaba el alta o actualización (*upsert*) en la misma función.
- `generate_material` en `app/services/ai.py` validaba la configuración de entorno de IA, armaba el payload HTTP, realizaba la llamada externa y recorría el JSON anidado de salida en un único bloque `try/except`.

Además, cuatro routers (`classrooms.py`, `students.py`, `materials.py` y `dashboard.py`) repetían el mismo bucle `for key, value in ...: setattr(item, key, value)` para actualizar entidades ORM.

### Antes de la refactorización (fragmentos reales)

```python
# app/routers/attendance.py (antes)
@router.put('', response_model=list[AttendanceOut])
def save_attendance(classroom_id: int, body: AttendanceIn, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id, active=True)
    student_ids = [entry.student_id for entry in body.entries]
    enrolled = set(db.scalars(select(Enrollment.student_id).where(
        Enrollment.classroom_id == classroom_id, Enrollment.student_id.in_(student_ids))).all())
    if enrolled != set(student_ids):
        raise HTTPException(422, 'Todos los estudiantes deben estar inscritos en la clase')
    existing = {record.student_id: record for record in db.scalars(select(Attendance).where(
        Attendance.classroom_id == classroom_id, Attendance.day == body.day,
        Attendance.student_id.in_(student_ids))).all()}
    records = []
    for entry in body.entries:
        record = existing.get(entry.student_id)
        if record is None:
            record = Attendance(classroom_id=classroom_id, day=body.day, **entry.model_dump())
            db.add(record)
        else:
            record.status, record.notes = entry.status, entry.notes
        records.append(record)
    commit(db)
    return records
```

```python
# app/services/ai.py (antes)
def generate_material(body: AIRequest) -> AIResponse:
    cfg = settings()
    if not cfg.openai_enabled or not cfg.openai_api_key or not cfg.openai_model:
        raise HTTPException(503, 'IA deshabilitada o sin configuración')
    payload = {'model': cfg.openai_model, 'store': False, 'max_output_tokens': 1200,
               'instructions': '...',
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
```

### Después de la refactorización

Se extrajeron funciones auxiliares con una sola responsabilidad y tipado explícito en `app/routers/attendance.py`, `app/services/ai.py` y `app/services/common.py`:

```python
# app/routers/attendance.py (después)
def _ensure_all_enrolled(db: Session, classroom_id: int, student_ids: list[int]) -> None:
    stmt = select(Enrollment.student_id).where(
        Enrollment.classroom_id == classroom_id,
        Enrollment.student_id.in_(student_ids),
    )
    enrolled = set(db.scalars(stmt).all())
    if enrolled != set(student_ids):
        raise HTTPException(422, 'Todos los estudiantes deben estar inscritos en la clase')


def _load_existing_map(
    db: Session,
    classroom_id: int,
    day: date,
    student_ids: list[int],
) -> dict[int, Attendance]:
    stmt = select(Attendance).where(
        Attendance.classroom_id == classroom_id,
        Attendance.day == day,
        Attendance.student_id.in_(student_ids),
    )
    return {record.student_id: record for record in db.scalars(stmt).all()}


def _upsert_attendance_entries(
    db: Session,
    classroom_id: int,
    body: AttendanceIn,
    existing: dict[int, Attendance],
) -> list[Attendance]:
    records: list[Attendance] = []
    for entry in body.entries:
        record = existing.get(entry.student_id)
        if record is None:
            record = Attendance(classroom_id=classroom_id, day=body.day, **entry.model_dump())
            db.add(record)
        else:
            record.status = entry.status
            record.notes = entry.notes
        records.append(record)
    return records


@router.put('', response_model=list[AttendanceOut])
def save_attendance(classroom_id: int, body: AttendanceIn, db: DB, teacher: CurrentTeacher):
    classroom(db, classroom_id, teacher.id, active=True)
    student_ids = [entry.student_id for entry in body.entries]
    _ensure_all_enrolled(db, classroom_id, student_ids)
    existing = _load_existing_map(db, classroom_id, body.day, student_ids)
    records = _upsert_attendance_entries(db, classroom_id, body, existing)
    commit(db)
    return records
```

```python
# app/services/ai.py (después)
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
```

```python
# app/services/common.py (helper compartido para eliminar bucles repetidos)
def apply_updates(item: Any, data: dict[str, Any]) -> None:
    for key, value in data.items():
        setattr(item, key, value)
```

### Evaluación bajo los 5 criterios de Código Limpio

1. **Legibilidad:** `save_attendance` y `generate_material` ahora se leen como una secuencia corta de pasos de alto nivel, respetando el límite de 100 caracteres por línea en todo `app/` y `tests/`.
2. **Nomenclatura:** Los nombres `_ensure_all_enrolled`, `_load_existing_map`, `_upsert_attendance_entries`, `_require_ai_config`, `_build_ai_payload`, `_extract_output_text` y `apply_updates` describen con exactitud qué hace cada función sin comentarios redundantes.
3. **Modularidad:** En `docs/metricas/python_radon_cc.txt`, los `94` bloques analizados en `app/` obtuvieron una complejidad ciclomática promedio **A (`1.76`)**, con `save_attendance` y `generate_material` en **A (`2`)**. En `docs/metricas/python_radon_mi.txt`, el 100 % de los módulos quedaron en **Grado A** (entre `40.08` y `100.00`).
4. **Manejo de errores:** Se conservan los códigos HTTP explícitos (`401`, `404`, `409`, `422`, `502`, `503`) sin exponer contraseñas ni datos sensibles en respuestas de validación (`validation_error`).
5. **Cero duplicidad:** `apply_updates` reemplazó los bucles `setattr` repetidos en los cuatro routers CRUD, y `flake8 app/ tests/ --max-line-length=100` finalizó con `0` errores (`docs/clean-code/python_flake8_despues.txt`).
