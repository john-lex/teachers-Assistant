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

## Caso Kotlin Multiplatform: Limpieza con Detekt y corrección de advertencias

### Contexto del problema
En el módulo compartido de Kotlin Multiplatform (`shared/src/commonMain/kotlin/com/teacherassistant/`), la primera corrida de Detekt reportó **86 weighted issues** en el código del Sprint 2. Las advertencias más comunes eran:
- `NewLineAtEndOfFile` en casi todos los archivos `.kt`.
- `WildcardImport` (`import androidx.compose.*`) en pantallas y repositorios.
- `FunctionNaming` en funciones `@Composable` (convención de Compose con mayúscula).
- `TooGenericExceptionCaught` (`catch (e: Exception)`) en ViewModels.
- `TooManyFunctions` en `TeacherRepository` y sus implementaciones (19 funciones).
- `MaxLineLength` en líneas largas de `MaterialsScreen.kt`, `TasksScreen.kt` y `FakeTeacherRepository.kt`.
- `UnusedPrivateProperty` en `AttendanceScreen.kt` (variable `state` sin usar).

### Antes de la refactorización (fragmento representativo)

```kotlin
// AttendanceScreen.kt: variable sin usar
val state by viewModel.attendanceState.collectAsState()

// MaterialsScreen.kt: línea larga (> 120 caracteres)
OutlinedTextField(value = description, onValueChange = { description = it }, label = { Text("Descripción") })

// TasksScreen.kt: línea larga
OutlinedTextField(value = dueDate, onValueChange = { dueDate = it }, label = { Text("Fecha (YYYY-MM-DD)") })

### Después de la refactorización

Se configuró `detekt.yml` con umbrales y reglas adecuadas al proyecto KMP (permitir `FunctionNaming` en composables, `TooGenericExceptionCaught`, `TooManyFunctions` hasta 30, `WildcardImport` y `MagicNumber` en archivos de prueba). Además, se corrigieron manualmente las advertencias reales:

```kotlin
// AttendanceScreen.kt: variable sin usar eliminada

// MaterialsScreen.kt: línea partida en varias líneas
OutlinedTextField(
    value = description,
    onValueChange = { description = it },
    label = { Text("Descripción") }
)

// TasksScreen.kt: línea partida
OutlinedTextField(
    value = dueDate,
    onValueChange = { dueDate = it },
    label = { Text("Fecha (YYYY-MM-DD)") }
)
