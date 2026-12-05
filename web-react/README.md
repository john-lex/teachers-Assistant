# Cliente Web — SPA Minimalista en React + Vite + TypeScript

## 1. Responsabilidad del Entorno
Proveer la interfaz Web de **Teacher Assistant** con **100 % de paridad funcional** frente a las aplicaciones de Escritorio y Móvil, consumiendo exclusivamente la API REST de Python (`/api/v1`).

El enfoque es **minimalista y seguro**: cero dependencias pesadas innecesarias, arquitectura modular limpia y protección explícita frente a vulnerabilidades comunes de aplicaciones SPA.

---

## 2. Stack Tecnológico Minimalista
- **Core:** React 19 + Vite + TypeScript estricto (`strict: true`)
- **Enrutamiento:** `react-router-dom`
- **Red y Estado:** `fetch` nativo centralizado en `src/services/apiClient.ts` + `React Context` (`AuthContext` e `InstitutionContext` para el filtro global multi-colegio)
- **Estilos:** CSS modular o Tailwind CSS (paleta lila/morada coherente con la app Kotlin)
- **Calidad y Pruebas:** ESLint (con regla de complejidad y seguridad React), Vitest + Testing Library

---

## 3. Estructura de Carpetas
```text
web-react/
├── src/
│   ├── main.tsx
│   ├── App.tsx                  # Definición de rutas públicas y privadas (ProtectedRoute)
│   ├── config/
│   │   └── env.ts               # Lectura validada de VITE_API_URL
│   ├── context/
│   │   ├── AuthContext.tsx      # Sesión JWT en memoria (NO localStorage) + usuario actual
│   │   └── InstitutionContext.tsx # Lista de colegios + colegio activo global ("Todos" o ID)
│   ├── services/
│   │   ├── apiClient.ts         # Wrapper único de fetch (inyecta Bearer token, maneja 401 y errores)
│   │   ├── mockApi.ts           # Datos simulados para desarrollo paralelo sin bloqueos
│   │   └── *.service.ts         # auth, institutions, courses, students, attendance, grades, deliverables, materials, reports
│   ├── types/                   # Interfaces TypeScript sincronizadas con los schemas de FastAPI
│   ├── utils/
│   │   └── validators.ts        # Validadores puros (rango de nota, URL segura http/https) — cubiertos con Vitest
│   ├── components/              # Layout (Sidebar + filtro global de colegio), StateFeedback (Loading/Empty/Error)
│   └── pages/                   # Las 10 vistas completas del sistema
├── tests/                       # Pruebas unitarias con Vitest (validadores, servicios y componentes clave)
├── .env.example                 # VITE_API_URL=http://localhost:8000 (NUNCA subir .env)
├── eslint.config.js
└── package.json
```

---

## 4. Pantallas Obligatorias (Paridad Total con Kotlin)
1. **Login / Registro (`/login`):** Formulario validado con mensajes claros ante error `401` o backend apagado.
2. **Dashboard (`/dashboard`):** Saludo con nombre real, selector global de colegio, tarjetas dinámicas (`Colegios`, `Clases`, `Estudiantes`, `Pendientes`), próximas entregas y accesos rápidos.
3. **Mis Colegios (`/institutions`):** CRUD de instituciones con configuración de jornada y escala de calificación.
4. **Cursos y Asignaturas (`/courses`):** Gestión de grupos (`5B`, `9A`) y materias filtradas por colegio.
5. **Mis Estudiantes (`/students`):** Búsqueda, alta/edición y modal/vista de ficha individual (promedio + inasistencias).
6. **Control de Asistencia (`/attendance`):** Selector de materia/fecha, marcado rápido (`P/A/T/E`), guardado en lote (`/attendance/batch`) e historial.
7. **Planilla de Calificaciones (`/grades`):** Tabla interactiva por periodo (1 a 4), validación en vivo según escala del colegio y visualización del nivel de desempeño devuelto por FastAPI.
8. **Calendario y Entregas (`/deliverables`):** Vista cronológica filtrable por colegio/estado, creación rápida y cambio de estado a `ENTREGADO`.
9. **Material de Estudio (`/materials`):** Gestión de recursos por materia con enlaces seguros (`rel="noopener noreferrer"`).
10. **Reportes y Auditoría (`/reports`):** Descarga directa de CSV por colegio y tabla de solo lectura del historial `audit_logs`.

---

## 5. Seguridad en React + Vite y Checklist ISO
- **ISO 27001 (Seguridad de la Información):**
  - **Sin JWT en `localStorage`:** Mantener el token solo en memoria (`AuthContext`) o usar cookie `HttpOnly` desde FastAPI para mitigar robo vía XSS.
  - **Prevención XSS:** Prohibido usar `dangerouslySetInnerHTML`. Validar en frontend y backend que los enlaces de `study_materials` inicien únicamente con `http://` o `https://`.
  - **Cero secretos en el bundle:** Solo `VITE_API_URL` va en `.env` (cualquier variable `VITE_*` es pública en el navegador).
  - **Auditoría de paquetes:** Ejecutar `pnpm audit` (o `npm audit`) antes de cerrar cada Sprint y guardar la salida en `docs/iso/`.
- **ISO 25010 (Usabilidad y Compatibilidad):** Diseño responsivo funcional en pantallas de portátil y móvil; feedback inmediato de carga (`Loading`), listas vacías (`Empty`) y recuperación ante errores de red (`Reintentar`).
- **ISO 29119 (Pruebas):** Pruebas unitarias en Vitest para `validators.ts`, `apiClient.ts` (manejo de `401` y errores) y flujos críticos de formulario/planilla.
- **Código Limpio:** Componentes pequeños (< 150 líneas), sin lógica `fetch` directa dentro de JSX (siempre a través de `services/`), TypeScript sin uso de `any`.

---

## 6. Comandos de Ejecución y Generación de Evidencias (`docs/`)
*(Usar `pnpm` o su equivalente en `npm`)*

```bash
# 1. Instalar dependencias y configurar entorno
pnpm install
cp .env.example .env

# 2. Levantar servidor de desarrollo (por defecto http://localhost:5173)
pnpm dev

# 3. Evidencia Clean Code (Cap. 2.2) -> docs/clean-code/
pnpm lint > ../docs/clean-code/web_eslint_despues.txt

# 4. Evidencia Pruebas y Cobertura ISO 29119 (Cap. 2.4) -> docs/metricas/
pnpm test -- --coverage
# Copiar carpeta coverage/ a ../docs/metricas/cov-web/

# 5. Evidencia Seguridad de Dependencias ISO 27001 (Cap. 2.3) -> docs/iso/
pnpm audit > ../docs/iso/security_audit_web.txt

# 6. Verificar compilación de producción sin errores TypeScript
pnpm build
```