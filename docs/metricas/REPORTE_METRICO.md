\# Reporte Métrico — Teacher Assistant (Sprint 4)



\*\*Proyecto:\*\* Teacher Assistant — Plataforma Multiplataforma y Multi-Colegio para Docentes  

\*\*Curso:\*\* Calidad de Software — ACA · William Bustos  

\*\*Institución:\*\* Corporación Unificada Nacional de Educación Superior (CUN)  

\*\*Periodo:\*\* 2026  

\*\*Integrantes:\*\* Diocelly Díaz Castillo, John Alexander Triana Ruiz, Eric Daniel Lara Martínez  

\*\*Fecha de consolidación:\*\* 2026-12-30



\---



\## 1. Métricas del Proyecto (Alcance y Gestión)



| Indicador | Valor o método de medición |

|---|---|

| Alcance funcional | 7 grupos funcionales del backend; 3 entornos de presentación (Web, Escritorio, Móvil). Planificación inicial: 24 combinaciones (8 × 3). |

| Paridad de integración | 3 clientes consumiendo el mismo contrato REST/JSON del backend en Render. Combinaciones aprobadas / planificadas × 100. |

| Interfaces móviles | 5 pantallas implementadas en Kotlin: Cursos, Estudiantes, Asistencia, Materiales, Tareas. |

| Cumplimiento de cronograma | Tareas del Sprint 4 completadas: #36, #37, #38. |

| Trabajo colaborativo | 3 integrantes activos; subequipos Backend+Web y Móvil+Escritorio. |

| Avance del incremento web | 10 vistas académicas identificadas; SPA completa en React + Vite + TypeScript. |

| Estructura backend | 7 grupos funcionales; `app/` con routers, services, models, schemas, security y CLI. |

| Inventario de pruebas web | 5 archivos de test (`validators.test.ts`, `apiClient.test.ts`, `sprint3.test.ts`, `LoginPage.test.tsx`, `DashboardPage.test.tsx`). |

| Inventario de pruebas Kotlin | 6 pruebas en `commonTest` (`StudentsViewModelTest`, `AttendanceViewModelTest`, `MaterialsViewModelTest`, `TasksViewModelTest`, `SharedCommonTest`, `SharedLogicDesktopTest`). |



\---



\## 2. Métricas del Proceso (Calidad y Defectos)



| Indicador | Valor o método de medición |

|---|---|

| Defectos detectados (Web) | 4 defectos registrados en `qa/registro\_defectos.md` (BUG-01 a BUG-04). |

| Defectos cerrados (Web) | 4 de 4 (tasa de resolución 100 %). |

| Defectos abiertos (Web) | 0. |

| Defectos Kotlin | Registrados en `qa/registro\_defectos.md`: conflicto de merge por reorganización de carpetas, 86 advertencias de Detekt, fallo de `runTest` por Dispatchers. |

| Cobertura de pruebas Web | 70.19 % statements, 60.85 % branches, 68.22 % functions, 74.46 % lines (`docs/metricas/web\_test\_coverage.txt`). |

| Pruebas Web ejecutadas | 19 pruebas aprobadas de 19 (5 archivos de test). |

| Pruebas Kotlin ejecutadas | 6 pruebas aprobadas de 6 (100 %) en `commonTest` (`docs/metricas/kotlin\_tests/index.html`). |

| Análisis estático Kotlin (Detekt) | 86 weighted issues (Sprint 2) → 0 weighted issues (Sprint 4). |

| Análisis estático Web (ESLint) | 0 errores / 0 advertencias (`pnpm lint`). |

| Análisis estático Backend (flake8) | \*(pendiente de consolidar datos de John/Diocelly)\*. |



\---



\## 3. Métricas del Producto (Calidad de Código Limpio)



| Indicador | Valor o método de medición |

|---|---|

| Módulo evaluado (Kotlin) | `shared/src/commonMain/kotlin/com/teacherassistant/` |

| Herramienta de análisis Kotlin | Detekt 1.23.8 |

| Issues ANTES (Sprint 2) | 86 weighted issues (`docs/clean-code/kotlin\_detekt\_antes.html`) |

| Issues DESPUÉS (Sprint 4) | 0 weighted issues (`docs/clean-code/kotlin\_detekt\_despues.html`) |

| Reglas de calidad Kotlin | Cero `import android.\*` en `commonMain`; cero operador `!!`; cero code smells. |

| Complejidad ciclomática Web | Media 2.26 en 443 funciones evaluadas (umbral ESLint complexity ≤ 10). |

| Duplicidad Web | 0 código muerto; validadores reutilizados en `src/utils/validators.ts`. |

| Manejo de errores Web | Centralizado en `apiClient.ts` (`ApiClientError`) + `ErrorView` accesible. |

| Manejo de errores Kotlin | `catch (e: Exception)` en ViewModels → `UiState.Error`, sin romper la UI. |

| Evidencias de refactorización | `docs/clean-code/refactorizacion\_antes\_despues.md` (casos Web React y Kotlin Multiplatform). |



\---



\## 4. Tabla Comparativa General (3 Entornos)



| Entorno | Herramienta | ANTES | DESPUÉS | Evidencia |

|---|---|---|---|---|

| Backend Python | `flake8` | \*(pendiente datos de John/Diocelly)\* | \*(pendiente)\* | `docs/clean-code/backend\_flake8\_\*.txt` |

| Web React | `eslint` | \*(pendiente conteo antes)\* | 0 errores / 0 advertencias | `docs/clean-code/web\_eslint\_despues.txt` |

| Kotlin Multiplatform | `detekt` | 86 weighted issues | 0 issues | `docs/clean-code/kotlin\_detekt\_despues.html` |



\---



\## 5. Entregables y Evidencias



| Entregable | Ubicación |

|---|---|

| APK Android | `releases/teacher-assistant-mobile.apk` (15.3 MB) |

| Ejecutable de Escritorio | `releases/teacher-assistant-desktop.jar` |

| Reporte Detekt ANTES | `docs/clean-code/kotlin\_detekt\_antes.html` |

| Reporte Detekt DESPUÉS | `docs/clean-code/kotlin\_detekt\_despues.html` |

| Evidencia de refactorización | `docs/clean-code/refactorizacion\_antes\_despues.md` |

| Resultados de pruebas Kotlin | `docs/metricas/kotlin\_tests/index.html` |

| Cobertura de pruebas Web | `docs/metricas/web\_test\_coverage.txt` |

| Bitácora de defectos | `qa/registro\_defectos.md` |

| Colección Postman | `qa/postman\_collection.json` |

| Prueba punta a punta | `qa/registro\_defectos.md` (sección Sprint 4) |



\---



\## 6. Observaciones



\- La prueba punta a punta se realizó con el backend desplegado en Render (`https://backend-teacher.onrender.com/api`) y base de datos PostgreSQL en Neon, verificando la sincronización de estudiantes entre Web, Escritorio y Móvil Android tras autenticación JWT.

\- Queda pendiente consolidar las cifras de `flake8` del backend (John/Diocelly) y la captura de la Web para completar la evidencia de la prueba punta a punta.

