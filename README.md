# Teacher Assistant — Plataforma Multiplataforma y Multi-Colegio para Docentes

**Teacher Assistant** es una plataforma de productividad y cumplimiento diseñada para docentes de **primaria y secundaria**, especialmente quienes laboran en **dos o más colegios simultáneamente**. Centraliza en una sola cuenta sus colegios, cursos, estudiantes, control de asistencia, calificaciones con auditoría inmutable, material de estudio y calendario de entregas institucionales, con **paridad funcional del 100 % en Web, Escritorio y Móvil**.

Proyecto desarrollado bajo estándares de **Calidad de Software**: Código Limpio, ISO 9001, ISO 27001, ISO 25010 e ISO 29119.

---

## 1. Arquitectura General (1 Backend Puro + 3 Clientes Independientes)

El sistema sigue un patrón **Cliente-Servidor desacoplado en Monorepo**. El **100 % de las reglas de negocio, persistencia relacional y seguridad** reside en la API REST de Python (`/api/v1`); los tres clientes consumen exactamente el mismo contrato JSON.

| Componente | Tecnología | Carpeta | Propósito / Entregable |
| :--- | :--- | :--- | :--- |
| **Backend API REST** | Python 3.11 + FastAPI + SQLAlchemy + PostgreSQL/SQLite | `/backend-python` | API pura (`/api/v1`) + Swagger (`/docs`) |
| **Aplicación Web (SPA)** | React + Vite + TypeScript (minimalista) | `/web-react` | Acceso desde cualquier navegador (`http://localhost:5173`) |
| **Aplicación de Escritorio** | Kotlin + Compose Multiplatform (`desktopMain`) | `/client-kotlin-multiplatform` | `/releases/teacher-assistant-desktop.jar` (o `.exe`) |
| **Aplicación Móvil Android** | Kotlin + Compose Multiplatform (`androidMain`) | `/client-kotlin-multiplatform` | `/releases/teacher-assistant-mobile.apk` |

---

## 2. Matriz de Paridad Funcional (Web = Escritorio = Móvil)

Los 3 clientes implementan los mismos **8 módulos operativos** sincronizados contra la misma base de datos:

| # | Módulo | Funcionalidades en Web, Escritorio y Móvil |
| :---: | :--- | :--- |
| **1** | **Autenticación y Sesión** | Registro/inicio de sesión seguro (JWT + bcrypt), perfil del docente y cierre de sesión limpio. |
| **2** | **Gestión Multi-Colegio** | CRUD de instituciones (nombre, jornada, escala min/max y nota aprobatoria) + **filtro global** (*Todos los colegios* o colegio específico). |
| **3** | **Dashboard Diario** | Contadores dinámicos (colegios, clases, estudiantes, entregas pendientes) + lista de próximas entregas y accesos rápidos. |
| **4** | **Cursos y Asignaturas** | CRUD de grupos de primaria/secundaria (ej. `5B`, `9A`) y asignaturas vinculadas a cada colegio. |
| **5** | **Mis Estudiantes** | CRUD de estudiantes por curso, contacto de acudiente, observaciones pedagógicas y ficha consolidada (promedio + inasistencias). |
| **6** | **Control de Asistencia** | Registro diario por lote (`PRESENTE`, `AUSENTE`, `TARDE`, `EXCUSADO`), edición de novedad e historial filtrable. |
| **7** | **Calificaciones y Auditoría** | Planilla por periodo (1 a 4), validación según escala del colegio, cálculo automático de desempeño (*BAJO, BASICO, ALTO, SUPERIOR*) y trazabilidad inmutable (`audit_logs`). |
| **8** | **Calendario, Material y Reportes** | Agenda de entregas institucionales (`PENDIENTE`, `EN_PROGRESO`, `ENTREGADO`), biblioteca de material de estudio y **exportación de reportes por colegio** (CSV/JSON). |

---

## 3. Distribución del Equipo (2 Subequipos en Paralelo)
*(Actualizar con nombres y usuarios reales de GitHub antes de la entrega)*

| Subequipo | Integrante | Usuario GitHub | Responsabilidad Técnica | Evidencias en `docs/` |
| :--- | :--- | :--- | :--- | :--- |
| **Backend + Web** | Integrante 1 | `@usuario1` | `backend-python/` (BD 10 tablas, Auth, Multi-Colegio, Notas, Auditoría, `pytest`) | `flake8`, `radon`, `cov-python`, ISO 27001, UML Clases y Secuencia |
| **Backend + Web** | Integrante 2 | `@usuario2` | `web-react/` (SPA completa en React + Vite + TS, seguridad cliente, `Vitest`, Postman) | `eslint`, `cov-web`, `npm/pnpm audit`, `qa/postman_collection.json`, ISO 29119 |
| **Móvil + Escritorio** | Integrante 3 | `@usuario3` | `client-kotlin-multiplatform/` (Ktor, Auth, Colegios, Dashboard, Cursos, Estudiantes, Asistencia, `.apk`) | `detekt`, Clean Code Kotlin, `commonTest`, UML Casos de Uso |
| **Móvil + Escritorio** | Integrante 4 | `@usuario4` | `client-kotlin-multiplatform/` (Layout responsivo, Notas, Calendario, Material, Reportes/Auditoría, `.jar`/`.exe`) | ISO 9001, ISO 25010, UML Despliegue, consolidado `REPORTE_METRICO.md` |

---

## 4. Arranque Rápido (Evaluación Docente)
1. **Backend API:** Seguir `backend-python/README.md` y levantar en `http://0.0.0.0:8000` (Swagger en `http://localhost:8000/docs`).
2. **Cliente Web:** Seguir `web-react/README.md` y abrir `http://localhost:5173`.
3. **Cliente Escritorio:** Ejecutar `java -jar releases/teacher-assistant-desktop.jar` (requiere JDK 17+).
4. **Cliente Móvil:** Instalar `releases/teacher-assistant-mobile.apk` en emulador Android o celular en la misma red Wi-Fi.

### Credenciales de Prueba (`seed.py`)
Incluye un docente precargado con **2 colegios** (*Colegio San José — Mañana* y *Liceo Moderno — Tarde*), cursos, estudiantes, asistencias, calificaciones y entregas próximas:
- **Correo:** `docente@teacherassistant.edu.co`
- **Contraseña:** `Docente2026*`

---

## 5. Mapa de Documentación y Evidencias (Informe IEEE)
- **Guía de trabajo en equipo y llenado de `docs/`:** [`TRABAJO_EN_EQUIPO_Y_METRICAS.md`](./TRABAJO_EN_EQUIPO_Y_METRICAS.md)
- **Manual Backend (Python / FastAPI):** [`backend-python/README.md`](./backend-python/README.md)
- **Manual Web (React / Vite / TS):** [`web-react/README.md`](./web-react/README.md)
- **Manual Móvil y Escritorio (Kotlin Multiplatform):** [`client-kotlin-multiplatform/README.md`](./client-kotlin-multiplatform/README.md)
- **Diagramas UML (Cap. 2.1):** [`docs/uml/`](./docs/uml/)
- **Código Limpio (Cap. 2.2):** [`docs/clean-code/`](./docs/clean-code/)
- **Normas ISO 9001, 27001, 25010 y 29119 (Cap. 2.3):** [`docs/iso/`](./docs/iso/)
- **Métricas Cuantitativas (Cap. 2.4):** [`docs/metricas/`](./docs/metricas/)
- **Pruebas Funcionales y Defectos:** [`qa/`](./qa/)
- **Compilados Finales (Cap. 2.5):** [`releases/`](./releases/)
