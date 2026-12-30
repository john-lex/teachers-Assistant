# Bitácora de Registro de Defectos (ISO/IEC 29119)

Este documento registra los defectos detectados durante las revisiones de código, pruebas de integración local y auditorías estáticas a lo largo de los Sprints 1 al 4, junto con su estado de cierre para el cálculo de la tasa de resolución y densidad de defectos.

## Resumen de Defectos — Módulo Web React (`Front/web-react`)

- **Defectos detectados:** 4
- **Defectos cerrados:** 4
- **Defectos abiertos:** 0
- **Tasa de resolución:** 100 %

## Tabla de Seguimiento

| ID | Fecha | Entorno | Fase | Descripción | Severidad | Estado | PR Fix |
| :---: | :---: | :---: | :---: | :--- | :---: | :---: | :---: |
| `BUG-01` | 2026-12-10 | Web | Sprint 1 / QA | Error `TS2307` al importar módulos `.module.css` bajo el aislamiento estricto de `pnpm` por falta de `"vite/client"` en `tsconfig.app.json` y `vite` como dependencia directa. | Media | Cerrado | `[PR Sprint 1]` |
| `BUG-02` | 2026-12-12 | Web | Sprint 2 / Auditoría | `pnpm audit` reportó 9 avisos de seguridad en dependencias transitivas de `vitest@3.2.7` y `@vitest/coverage-v8@3.2.7`. Se corrigió actualizando ambos paquetes a `4.1.12`. | Alta | Cerrado | `[PR Sprint 2]` |
| `BUG-03` | 2026-12-19 | Web | Sprint 3 / PR | Fallo de pre-empaquetado en `esbuild` (`No matching export for isValidPassword`) después de integrar `develop`, causado por importaciones antiguas en `AuthCredentialsForm.tsx` y archivos residuales del Sprint 1. | Alta | Cerrado | `[PR Sprint 3]` |
| `BUG-04` | 2026-12-20 | Web / API | Sprint 3 / Integración | Rechazo de preflight CORS (`400 Bad Request`) al abrir el cliente en `127.0.0.1:5173` porque FastAPI autoriza `http://localhost:5173`. Se fijó `host: 'localhost'` y `strictPort: true` en `vite.config.ts`. | Media | Cerrado | `[PR Sprint 3]` |

> Nota para el equipo: agregar en esta misma tabla los defectos detectados en `backend-python` (Python) y `client-kotlin-multiplatform` (Móvil / Escritorio) con su respectivo número de Pull Request en la columna `PR Fix` antes de cerrar el reporte final en `develop`.

---

## Prueba punta a punta — Sprint 4 (Backend Render + Web + Escritorio + Móvil Android)

- **Fecha:** 2026-12-30
- **Entorno:** Backend en Render (`https://backend-teacher.onrender.com/api`) con base de datos PostgreSQL en Neon.
- **Clientes evaluados:** Web (React), Escritorio (Kotlin `.jar`), Móvil Android (Kotlin `.apk`).
- **Resultado:** Aprobado. Los 3 clientes muestran los mismos estudiantes del backend (`Ana Pérez Gonzalez` id 2 y `Juan Bautista` id 3) tras autenticación JWT.
- **Observaciones:** La pantalla de Asistencia en Kotlin usa estudiantes de prueba locales; pendiente conectar al backend real. APK actualizado en `releases/teacher-assistant-mobile.apk`.
