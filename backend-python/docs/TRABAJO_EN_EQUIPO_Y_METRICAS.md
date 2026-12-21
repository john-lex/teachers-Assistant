# Guía de Trabajo en Equipo, Normas ISO y Recolección de Evidencias (`docs/`)

Este documento establece las reglas operativas para que los **4 integrantes trabajen en paralelo sin bloqueos** y construyan las evidencias del informe IEEE **mientras programan** (evitando correr al final o inventar métricas).

---

## 1. Flujo de Trabajo en GitHub (Evidencia ISO 9001 y 40 % Colaborativo)

### Protección de ramas (*Rulesets*)
- **`main` (Protegida):** Solo versiones estables listas para entrega. Recibe Pull Requests únicamente desde `develop` al cerrar un Sprint.
- **`develop` (Protegida):** Rama de integración continua donde se fusionan las tareas terminadas de todos los integrantes.
- **Ramas personales (siempre en minúsculas, creadas desde `develop`):**
  - Backend: `feature/py-<modulo>` (ej. `feature/py-institutions-api`)
  - Web React: `feature/web-<modulo>` (ej. `feature/web-grades-sheet`)
  - Kotlin: `feature/kt-<modulo>` (ej. `feature/kt-attendance-ui`)
  - Correcciones: `fix/<py|web|kt>-<error>` (ej. `fix/py-cors-origin`)
  - Pruebas / Docs: `test/<py|web|kt>-<tema>` | `docs/<tema>`

### Rutina diaria obligatoria en terminal
```bash
# 1. Traer siempre los últimos cambios de develop antes de iniciar una tarea
git checkout develop
git pull origin develop

# 2. Crear tu rama personal en minúsculas
git checkout -b feature/web-dashboard

# 3. Hacer commits pequeños, frecuentes y ligados al Issue del tablero Kanban
git add .
git commit -m "feat(web): conectar tarjetas del dashboard y filtro multi-colegio (Refs #4)"

# 4. Subir tu rama y abrir Pull Request hacia develop en GitHub
git push -u origin feature/web-dashboard
```

### Reglas de Pull Request (PR)
1. **Base obligatoria:** Todo PR de trabajo apunta a `develop` (nunca directo a `main`).
2. **Revisión cruzada:** Nadie aprueba su propio PR. Otro compañero revisa que no haya `.env`, secretos, archivos temporales ni lógica rota, deja al menos 1 comentario técnico y aprueba.
3. **Trazabilidad:** El cuerpo del PR debe indicar: *Qué cambia*, *Cómo se probó* y *Qué Issue cierra* (`Closes #N`).
4. **Higiene de commits:** Usar prefijos semánticos (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`). Prohibidos mensajes vagos como `avance` o `cambios varios`.

---

## 2. Regla Anti-Bloqueos: Desarrollo por Contrato

Ni **Web (`web-react`)** ni **Kotlin (`client-kotlin-multiplatform`)** esperan a que **Backend (`backend-python`)** termine un endpoint para avanzar:
1. Todos respetan exactamente las rutas y JSON definidos en `backend-python/README.md`.
2. Mientras Python implementa el endpoint real, Web usa un adaptador `mockApi.ts` y Kotlin usa `FakeTeacherRepository` con el mismo formato JSON.
3. Al fusionarse el endpoint en `develop`, Web y Kotlin cambian la bandera/instancia a la API real sin reescribir pantallas.

---

## 3. Plan de Sprints Sincronizado + Llenado Progresivo de `docs/`

Cada Sprint **NO se considera terminado** hasta que sus archivos de evidencia estén subidos dentro de `docs/` y `qa/`:

| Sprint | `backend-python/` | `web-react/` | `client-kotlin-multiplatform/` | Qué SE DEBE LLENAR en `docs/` y `qa/` al cerrar |
| :--- | :--- | :--- | :--- | :--- |
| **Sprint 1: Base, Auth y Multi-Colegio** | 10 tablas SQL, `seed.py`, CORS, `/health`, `/auth/*`, `/institutions/*`, `/dashboard/summary`. | Proyecto Vite + TS, `apiClient`, `AuthContext`, `InstitutionContext`, Login, Colegios y Dashboard. | Base Compose Multiplatform, `AdaptiveScaffold`, Ktor, Login, Colegios y Dashboard. | `docs/uml/casos_uso.png`, `docs/uml/despliegue.png`, captura inicial del tablero GitHub Projects y creación de `qa/registro_defectos.md`. |
| **Sprint 2: Operación de Aula** | `/courses/*`, `/subjects/*`, `/students/*`, `/attendance/*` + primeras pruebas `pytest`. | Pantallas de Cursos/Asignaturas, Estudiantes (y ficha) y Asistencia por lote + primeras pruebas `Vitest`. | Pantallas compartidas (Móvil + Escritorio) de Cursos, Estudiantes y Asistencia + pruebas `commonTest`. | `docs/uml/clases.png`, **primera corrida (ANTES)** de `flake8`, `eslint` y `detekt` en `docs/clean-code/`, primeros bugs en `qa/registro_defectos.md`. |
| **Sprint 3: Notas, Calendario, Material y Reportes** | `/grades/*` (cálculo SIE + `audit_logs`), `/deliverables/*`, `/materials/*`, `/reports/*`, `/audit-logs`. | Pantallas de Planilla de Notas, Calendario/Entregas, Material, Reporte CSV y Auditoría. | Pantallas compartidas de Notas, Calendario/Entregas, Material, Reporte CSV y Auditoría. | `docs/uml/secuencia_notas.png`, `qa/postman_collection.json`, `qa/matriz_pruebas_iso29119.md`, prueba punta a punta Web -> API -> Móvil/Escritorio. |
| **Sprint 4: Refactor, Seguridad, Métricas y Releases** | Refactorización Clean Code, `pytest --cov` (>= 80 %), `radon`, `pip-audit`. | Refactorización Clean Code, `eslint` en 0 errores, `vitest --coverage`, `pnpm/npm audit`. | Refactorización Clean Code, `detekt` limpio, `commonTest`, compilar `.apk` y `.jar`/`.exe` en `/releases`. | **Segunda corrida (DESPUÉS)** en `docs/clean-code/` + `refactorizacion_antes_despues.md`, `docs/iso/MATRIZ_ISO.md`, `docs/metricas/REPORTE_METRICO.md`. |

---

## 4. Guía Exacta de Contenido para cada Carpeta de `docs/` y `qa/`

### `docs/uml/` (Capítulo 2.1)
Guardar siempre el archivo editable (`.puml` o `.drawio`) y la imagen exportada en alta resolución (`.png`):
1. `casos_uso.png` — Actor Docente y los 8 módulos multi-colegio.
2. `clases.png` — Las 10 tablas y sus relaciones (`Institution` -> `Course` -> `Subject` -> `Student`, `Grade` -> `AuditLog`).
3. `secuencia_notas.png` — Registro de calificación desde React/Kotlin -> FastAPI -> `GradeService` -> transacción atómica en `grades` + `audit_logs`.
4. `despliegue.png` — 3 clientes independientes (Navegador React, JVM Escritorio, Android Móvil) comunicándose vía HTTPS/HTTP JSON con FastAPI y SQLite/PostgreSQL.

### `docs/clean-code/` (Capítulo 2.2)
- `python_flake8_antes.txt` y `python_flake8_despues.txt`
- `web_eslint_antes.txt` y `web_eslint_despues.txt`
- `kotlin_detekt_antes.html` y `kotlin_detekt_despues.html`
- `refactorizacion_antes_despues.md` — Mínimo 3 ejemplos reales (1 en Python, 1 en React/TS, 1 en Kotlin) mostrando código antes y después evaluando los 5 criterios: *Legibilidad, Nomenclatura, Modularidad, Manejo de errores y Cero duplicidad*.

### `docs/iso/` (Capítulo 2.3)
- `MATRIZ_ISO.md` — Tabla consolidada vinculando código real y capturas para las 4 normas:
  - **ISO 9001:** Capturas de GitHub Projects (Kanban), Rulesets en `main`/`develop` y PRs revisados.
  - **ISO 27001:** `bcrypt`, expiración JWT, aislamiento por `teacher_id`, `audit_logs`, CORS estricto, no `localStorage` en Web, `.gitignore` sin `.env`, reportes `pip-audit` y `pnpm/npm audit`.
  - **ISO 25010:** Paridad funcional Web/Escritorio/Móvil, diseño responsivo, tiempos de respuesta `< 300 ms` en Postman, manejo de errores de red sin cierres forzosos.
  - **ISO 29119:** Plan y matriz de casos de prueba (`qa/`), cobertura `pytest`, `Vitest`, `commonTest` y colección Postman.
- `security_audit_python.txt` y `security_audit_web.txt` (salidas de auditoría de dependencias).

### `docs/metricas/` (Capítulo 2.4)
Guardar los reportes crudos (`python_radon_cc.txt`, `python_radon_mi.txt`, carpeta `cov-python/`, carpeta `cov-web/`, reportes `kotlin_tests/`) y consolidar las cifras reales en `docs/metricas/REPORTE_METRICO.md` con estas 3 tablas:

#### 1. Métricas de Proyecto (Fuente: GitHub Projects e Insights)
| Indicador | Fórmula / Fuente | Meta | Sprint 1 | Sprint 2 | Sprint 3 | Final |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Cumplimiento de tareas | `(Issues Cerrados / Issues Planificados) × 100` | >= 90 % | _% | _% | _% | _% |
| Variación de cronograma | Días de retraso al cierre de Sprint | 0 días | _ | _ | _ | _ |
| Equidad de aportes | Commits y PRs por autor (*GitHub Insights*) | Balanceado | _ | _ | _ | _ |
| Tiempo medio de revisión PR | Horas entre apertura y aprobación | < 24 h | _ | _ | _ | _ |

#### 2. Métricas de Proceso (Fuente: Pruebas y `qa/registro_defectos.md`)
| Indicador | Fuente | Meta | Python | Web React | Kotlin |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Defectos detectados en PR / QA | `qa/registro_defectos.md` | 100 % resueltos | _ | _ | _ |
| Cobertura de pruebas unitarias | `pytest-cov` / `vitest` / `commonTest` | >= 80 % core | _% | _% | _% |
| Pruebas automatizadas pasadas | Ejecución final en `develop` | 100 % | _/_ | _/_ | _/_ |
| Pruebas API funcionales (Postman) | `qa/postman_collection.json` | 100 % | _/_ | N/A | N/A |

#### 3. Métricas de Producto (Fuente: Análisis Estático y Postman)
| Indicador | Herramienta | Meta | Python | Web React | Kotlin |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Complejidad ciclomática media | `radon cc` / `eslint complexity` / `detekt` | <= 5 (Grado A) | _ | _ | _ |
| Índice de mantenibilidad (MI) | `radon mi` (Python) | Grado A (>= 20) | _ | N/A | N/A |
| Incidencias críticas de estilo | `flake8` / `eslint` / `detekt` | 0 | _ | _ | _ |
| Densidad de defectos | `Defectos totales / KLOC` | < 5 / KLOC | _ | _ | _ |
| Tiempo de respuesta medio API | Runner de Postman | < 300 ms | _ ms | N/A | N/A |

### `qa/` (Pruebas de Sistema y Aceptación — ISO 29119)
- `postman_collection.json` — Colección exportada con aserciones automatizadas para los endpoints `/api/v1`.
- `matriz_pruebas_iso29119.md` — Casos de prueba caja negra (ID, módulo, precondición, pasos, resultado esperado, resultado en Web / Escritorio / Móvil, estado).
- `registro_defectos.md` — Bitácora viva alimentada cada vez que alguien detecta un bug:

| ID | Fecha | Entorno | Fase | Descripción | Severidad | Estado | PR Fix |
| :---: | :---: | :---: | :---: | :--- | :---: | :---: | :---: |
| `BUG-01` | 2026-12-XX | Python / Web / Móvil / Escritorio | PR / QA | Descripción concisa del fallo | Alta / Media / Baja | Cerrado | `#12` |