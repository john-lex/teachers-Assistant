# Teacher Assistant — Cliente Web

## SPA Minimalista en React + Vite + TypeScript

---

## 1. Responsabilidad del entorno

El cliente web de **Teacher Assistant** es una aplicación de página única (SPA)
orientada a facilitar la gestión académica de docentes de educación primaria
y secundaria que trabajan en una o varias instituciones educativas.

El objetivo es alcanzar el **100 % de paridad funcional** frente a las
aplicaciones de Escritorio y Móvil, consumiendo exclusivamente la API REST
desarrollada en Python con FastAPI (`/api/`).

El enfoque de desarrollo es minimalista, modular, escalable y seguro,
evitando dependencias pesadas innecesarias y promoviendo buenas prácticas
de ingeniería de software.

### Principios de desarrollo

- Separación de responsabilidades.
- Reutilización de componentes.
- Arquitectura modular.
- Centralización de peticiones HTTP.
- Gestión global del estado mediante React Context.
- Tipado estricto mediante TypeScript.
- Encapsulamiento de estilos mediante CSS Modules.
- Protección frente a vulnerabilidades comunes de aplicaciones SPA.
- Aplicación de buenas prácticas de Clean Code.
- Implementación de pruebas automatizadas.
- Alineación con estándares de calidad y seguridad del software.

---

## 2. Stack tecnológico minimalista

| Tecnología | Responsabilidad |
|---|---|
| React 19 | Construcción de interfaces y componentes reutilizables. |
| Vite | Servidor de desarrollo y compilación de producción. |
| TypeScript | Tipado estricto y prevención de errores. |
| React Router DOM | Enrutamiento y protección de rutas. |
| React Context | Gestión del estado global de la aplicación. |
| Fetch API | Comunicación con la API REST del backend. |
| CSS Modules | Encapsulamiento de estilos por componente. |
| CSS Variables | Centralización de colores, estilos y valores visuales. |
| ESLint | Análisis estático y calidad del código. |
| Vitest | Ejecución de pruebas unitarias. |
| Testing Library | Pruebas de componentes e interacción de usuarios. |
| npm / pnpm | Gestión de dependencias y ejecución de scripts. |

### 2.1. Core

- React 19.
- Vite.
- TypeScript en modo estricto (`strict: true`).

### 2.2. Enrutamiento

- `react-router-dom`.
- Rutas públicas y privadas.
- Protección de rutas mediante `ProtectedRoute`.
- Navegación centralizada desde `App.tsx`.

### 2.3. Red y gestión del estado

- `fetch` nativo centralizado en `src/services/apiClient.ts`.
- `AuthContext` para la gestión de autenticación y sesión.
- `InstitutionContext` para la gestión global de instituciones educativas.
- Filtro multi-colegio mediante selección de institución.
- Datos simulados mediante `mockApi.ts` para desarrollo independiente.

### 2.4. Estilos

- CSS Modules.
- Variables CSS globales.
- Diseño responsivo.
- Paleta de colores lila y morada coherente con la aplicación Kotlin.
- Centralización de estilos mediante `global.css` y `tokens.css`.

### 2.5. Calidad y pruebas

- ESLint.
- Vitest.
- React Testing Library.
- Validaciones de formularios.
- Pruebas unitarias.
- Generación de informes de cobertura.
- Auditoría de dependencias.

---

## 3. Estructura de carpetas del proyecto

El proyecto se encuentra organizado mediante una arquitectura modular,
separando las responsabilidades de presentación, configuración,
gestión del estado, comunicación con servicios, modelos de datos,
utilidades y pruebas automatizadas.

```text
Front/
└── web-react/
    ├── node_modules/
    ├── src/
    │   ├── components/
    │   │   ├── AuthCredentialsForm.module.css
    │   │   ├── AuthCredentialsForm.tsx
    │   │   ├── AuthHeroPanel.module.css
    │   │   ├── AuthHeroPanel.tsx
    │   │   ├── ConfirmDialog.tsx
    │   │   ├── Dialog.module.css
    │   │   ├── Icons.tsx
    │   │   ├── InstitutionCard.tsx
    │   │   ├── InstitutionFormFields.tsx
    │   │   ├── InstitutionModal.tsx
    │   │   ├── Layout.module.css
    │   │   ├── Layout.tsx
    │   │   ├── ProtectedRoute.tsx
    │   │   ├── QuickActionsCard.tsx
    │   │   ├── SidebarNav.tsx
    │   │   ├── StatCard.tsx
    │   │   ├── StateFeedback.module.css
    │   │   ├── StateFeedback.tsx
    │   │   └── UpcomingDeliverablesCard.tsx
    │   │
    │   ├── config/
    │   │   └── env.ts
    │   │
    │   ├── context/
    │   │   ├── AuthContext.tsx
    │   │   └── InstitutionContext.tsx
    │   │
    │   ├── pages/
    │   │   ├── ComingSoonPage.tsx
    │   │   ├── DashboardPage.module.css
    │   │   ├── DashboardPage.tsx
    │   │   ├── InstitutionsPage.module.css
    │   │   ├── InstitutionsPage.tsx
    │   │   ├── LoginPage.module.css
    │   │   └── LoginPage.tsx
    │   │
    │   ├── services/
    │   │   ├── apiClient.ts
    │   │   ├── auth.service.ts
    │   │   ├── dashboard.service.ts
    │   │   ├── institutions.service.ts
    │   │   └── mockApi.ts
    │   │
    │   ├── styles/
    │   │   ├── global.css
    │   │   └── tokens.css
    │   │
    │   ├── types/
    │   │   ├── academic.ts
    │   │   ├── audit.ts
    │   │   ├── auth.ts
    │   │   ├── deliverable.ts
    │   │   └── institution.ts
    │   │
    │   ├── utils/
    │   │   └── validators.ts
    │   │
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── vite-env.d.ts
    │
    ├── tests/
    │   ├── setup.ts
    │   └── validators.test.ts
    │
    ├── .env.example
    ├── eslint.config.js
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── pnpm-lock.yaml
    ├── pnpm-workspace.yaml
    ├── README.md
    ├── tsconfig.app.json
    ├── tsconfig.json
    ├── tsconfig.node.json
    └── vite.config.ts
```

---

### 3.1. Componentes reutilizables (`src/components/`)

Contiene los componentes visuales y funcionales reutilizables de la
aplicación, permitiendo disminuir la duplicación de código y facilitar
el mantenimiento del sistema.

| Archivo | Responsabilidad |
|---|---|
| `AuthCredentialsForm.tsx` | Formulario de ingreso de credenciales y registro de usuarios. |
| `AuthCredentialsForm.module.css` | Estilos del formulario de autenticación. |
| `AuthHeroPanel.tsx` | Panel visual de presentación de Teacher Assistant. |
| `AuthHeroPanel.module.css` | Estilos del panel de presentación. |
| `ConfirmDialog.tsx` | Diálogo reutilizable para confirmar operaciones. |
| `Dialog.module.css` | Estilos compartidos de ventanas de diálogo. |
| `Icons.tsx` | Centralización de iconos utilizados en la aplicación. |
| `InstitutionCard.tsx` | Tarjeta de información de instituciones educativas. |
| `InstitutionFormFields.tsx` | Campos reutilizables del formulario de instituciones. |
| `InstitutionModal.tsx` | Ventana modal para creación y edición de instituciones. |
| `Layout.tsx` | Estructura principal de las páginas privadas. |
| `Layout.module.css` | Estilos de la estructura principal de navegación. |
| `ProtectedRoute.tsx` | Control de acceso a las rutas privadas. |
| `QuickActionsCard.tsx` | Tarjeta de accesos rápidos del Dashboard. |
| `SidebarNav.tsx` | Menú lateral de navegación. |
| `StatCard.tsx` | Tarjetas de indicadores estadísticos. |
| `StateFeedback.tsx` | Representación de estados de carga, error y listas vacías. |
| `StateFeedback.module.css` | Estilos de los estados de retroalimentación. |
| `UpcomingDeliverablesCard.tsx` | Visualización de próximas entregas académicas. |

Los componentes deben mantener una responsabilidad específica,
favoreciendo la aplicación del principio de responsabilidad única (SRP).

---

### 3.2. Configuración (`src/config/`)

Contiene la configuración general del entorno de ejecución.

| Archivo | Responsabilidad |
|---|---|
| `env.ts` | Lectura, validación y centralización de las variables de entorno. |

La configuración de conexión con el backend se realiza mediante
la variable de entorno `VITE_API_URL`.

```env
VITE_API_URL=http://localhost:8000
```

Las variables que utilizan el prefijo `VITE_` son públicas y pueden
ser consultadas desde el navegador.

---

### 3.3. Gestión del estado global (`src/context/`)

Contiene los contextos de React encargados de compartir información
entre los diferentes componentes y páginas de la aplicación.

| Archivo | Responsabilidad |
|---|---|
| `AuthContext.tsx` | Administración de la sesión y usuario autenticado. |
| `InstitutionContext.tsx` | Administración de las instituciones y selección del colegio activo. |

#### AuthContext

Responsabilidades previstas:

- Administración del usuario autenticado.
- Gestión del inicio de sesión.
- Gestión del cierre de sesión.
- Administración del token JWT en memoria.
- Control del estado de autenticación.
- Manejo de sesiones expiradas.

#### InstitutionContext

Responsabilidades previstas:

- Administración de la lista de instituciones.
- Selección de la institución activa.
- Implementación del filtro global multi-colegio.
- Disponibilidad de información institucional entre componentes.
- Selección de todas las instituciones o de una institución específica.

---

### 3.4. Páginas principales (`src/pages/`)

Contiene las vistas principales del sistema y la composición de los
componentes necesarios para cada funcionalidad.

| Archivo | Responsabilidad |
|---|---|
| `LoginPage.tsx` | Pantalla de inicio de sesión y registro. |
| `LoginPage.module.css` | Estilos de la pantalla de autenticación. |
| `DashboardPage.tsx` | Panel principal de indicadores académicos. |
| `DashboardPage.module.css` | Estilos del panel principal. |
| `InstitutionsPage.tsx` | Administración de instituciones educativas. |
| `InstitutionsPage.module.css` | Estilos del módulo de instituciones. |
| `ComingSoonPage.tsx` | Pantalla provisional para módulos en desarrollo. |

Las páginas se encargan de integrar los componentes visuales,
los contextos y los servicios necesarios para cada funcionalidad.

---

### 3.5. Servicios (`src/services/`)

Esta capa centraliza la comunicación entre el frontend y el backend,
manteniendo la lógica de acceso a datos separada de los componentes
de presentación.

| Archivo | Responsabilidad |
|---|---|
| `apiClient.ts` | Cliente HTTP centralizado para el consumo de la API REST. |
| `auth.service.ts` | Operaciones de autenticación y registro. |
| `dashboard.service.ts` | Consulta de indicadores e información del Dashboard. |
| `institutions.service.ts` | Operaciones CRUD de instituciones educativas. |
| `mockApi.ts` | Simulación de respuestas para pruebas y desarrollo independiente. |

#### apiClient.ts

El cliente HTTP debe centralizar las siguientes responsabilidades:

- Configuración de la URL base.
- Construcción de peticiones HTTP.
- Administración de encabezados.
- Inyección del token Bearer.
- Manejo de respuestas HTTP.
- Manejo de errores de conexión.
- Control de respuestas `401 Unauthorized`.
- Procesamiento de respuestas JSON.

Los componentes y páginas deben consumir los servicios correspondientes,
evitando realizar peticiones HTTP directamente desde JSX.

#### Servicios contemplados para próximas funcionalidades

- `courses.service.ts`
- `students.service.ts`
- `attendance.service.ts`
- `grades.service.ts`
- `deliverables.service.ts`
- `materials.service.ts`
- `reports.service.ts`

---

### 3.6. Estilos globales (`src/styles/`)

Contiene los estilos compartidos y las variables visuales de la aplicación.

| Archivo | Responsabilidad |
|---|---|
| `global.css` | Estilos generales y reglas compartidas de la aplicación. |
| `tokens.css` | Variables de diseño y valores visuales reutilizables. |

La estrategia de estilos permite centralizar:

- Paleta de colores.
- Tipografías.
- Espaciados.
- Bordes.
- Sombras.
- Tamaños.
- Colores de estado.
- Consistencia visual entre componentes.

Los estilos específicos de cada componente se administran mediante
archivos con extensión `.module.css`.

---

### 3.7. Tipos e interfaces (`src/types/`)

Contiene las interfaces y tipos de TypeScript utilizados para representar
los modelos de información del sistema.

| Archivo | Responsabilidad |
|---|---|
| `academic.ts` | Modelos relacionados con la información académica. |
| `audit.ts` | Modelos relacionados con registros de auditoría. |
| `auth.ts` | Interfaces de autenticación, credenciales y usuarios. |
| `deliverable.ts` | Modelos relacionados con entregas académicas. |
| `institution.ts` | Interfaces de instituciones educativas. |

Los tipos deben mantenerse sincronizados con los esquemas definidos
en el backend FastAPI.

El uso de TypeScript permite:

- Detectar errores durante el desarrollo.
- Mejorar el autocompletado.
- Facilitar el mantenimiento.
- Documentar los contratos de datos.
- Reducir errores de integración.
- Evitar el uso innecesario de `any`.

---

### 3.8. Utilidades (`src/utils/`)

Contiene funciones reutilizables independientes de la interfaz gráfica.

| Archivo | Responsabilidad |
|---|---|
| `validators.ts` | Funciones puras para validaciones y reglas de entrada de datos. |

Las validaciones contempladas incluyen:

- Validación de campos obligatorios.
- Validación de formatos de datos.
- Validación de rangos de calificaciones.
- Validación de enlaces seguros.
- Restricción de protocolos no permitidos.

Las funciones de validación deben contar con pruebas unitarias
independientes.

---

### 3.9. Pruebas automatizadas (`tests/`)

Contiene los archivos destinados a la validación del comportamiento
de las funcionalidades del sistema.

| Archivo | Responsabilidad |
|---|---|
| `setup.ts` | Configuración inicial del entorno de pruebas. |
| `validators.test.ts` | Pruebas unitarias de las funciones de validación. |

Las pruebas automatizadas se desarrollan utilizando Vitest y
Testing Library.

Se contempla ampliar la cobertura de pruebas para:

- Servicios HTTP.
- Autenticación.
- Componentes reutilizables.
- Formularios.
- Rutas protegidas.
- Gestión de instituciones.
- Manejo de errores.
- Planilla de calificaciones.

---

### 3.10. Archivos principales de la aplicación

| Archivo | Responsabilidad |
|---|---|
| `App.tsx` | Definición de rutas públicas y privadas de la aplicación. |
| `main.tsx` | Punto de entrada y montaje de la aplicación React. |
| `vite-env.d.ts` | Declaraciones de tipos correspondientes al entorno Vite. |

---

### 3.11. Archivos de configuración del proyecto

| Archivo | Responsabilidad |
|---|---|
| `.env.example` | Plantilla de configuración de variables de entorno. |
| `eslint.config.js` | Configuración de reglas de análisis estático y calidad. |
| `index.html` | Documento HTML principal de la aplicación. |
| `package.json` | Definición de dependencias, metadatos y scripts. |
| `package-lock.json` | Control de versiones de dependencias mediante npm. |
| `pnpm-lock.yaml` | Control de versiones de dependencias mediante pnpm. |
| `pnpm-workspace.yaml` | Configuración del espacio de trabajo de pnpm. |
| `README.md` | Documentación técnica del proyecto. |
| `tsconfig.json` | Configuración general de TypeScript. |
| `tsconfig.app.json` | Configuración TypeScript de la aplicación. |
| `tsconfig.node.json` | Configuración TypeScript de las herramientas Node.js. |
| `vite.config.ts` | Configuración del servidor de desarrollo y compilación Vite. |

---

## 4. Pantallas obligatorias — Paridad funcional con Kotlin

Teacher Assistant contempla diez módulos funcionales que deben mantener
coherencia con las aplicaciones de Escritorio y Móvil.

### 4.1. Estado actual de las pantallas

| N.º | Módulo | Ruta | Estado |
|---|---|---|---|
| 1 | Login / Registro | `/login` | 🟢 Página existente |
| 2 | Dashboard | `/dashboard` | 🟢 Página existente |
| 3 | Mis colegios | `/institutions` | 🟢 Página existente |
| 4 | Cursos y asignaturas | `/courses` | 🟡 Pendiente |
| 5 | Mis estudiantes | `/students` | 🟡 Pendiente |
| 6 | Control de asistencia | `/attendance` | 🟡 Pendiente |
| 7 | Planilla de calificaciones | `/grades` | 🟡 Pendiente |
| 8 | Calendario y entregas | `/deliverables` | 🟡 Pendiente |
| 9 | Material de estudio | `/materials` | 🟡 Pendiente |
| 10 | Reportes y auditoría | `/reports` | 🟡 Pendiente |

> El estado corresponde a la estructura de archivos identificada.
> La disponibilidad de una página no garantiza que todas sus
> funcionalidades estén implementadas, integradas o probadas.

### 4.2. Login / Registro (`/login`)

- Inicio de sesión.
- Registro de usuarios.
- Validación de credenciales.
- Validación de campos obligatorios.
- Mensajes de error de autenticación.
- Manejo de respuestas `401 Unauthorized`.
- Manejo de errores de conexión con el backend.

Componentes relacionados:

- `LoginPage.tsx`
- `AuthCredentialsForm.tsx`
- `AuthHeroPanel.tsx`
- `AuthContext.tsx`
- `auth.service.ts`

### 4.3. Dashboard (`/dashboard`)

- Saludo personalizado con el nombre del docente.
- Selector global de institución educativa.
- Indicadores dinámicos de colegios.
- Indicadores de clases.
- Indicadores de estudiantes.
- Indicadores de actividades pendientes.
- Visualización de próximas entregas.
- Accesos rápidos.

Componentes relacionados:

- `DashboardPage.tsx`
- `StatCard.tsx`
- `QuickActionsCard.tsx`
- `UpcomingDeliverablesCard.tsx`
- `dashboard.service.ts`

### 4.4. Mis colegios (`/institutions`)

- Creación de instituciones educativas.
- Consulta de instituciones.
- Edición de información institucional.
- Eliminación de instituciones.
- Configuración de jornada académica.
- Configuración de escala de calificación.
- Confirmación de operaciones.

Componentes relacionados:

- `InstitutionsPage.tsx`
- `InstitutionCard.tsx`
- `InstitutionFormFields.tsx`
- `InstitutionModal.tsx`
- `ConfirmDialog.tsx`
- `InstitutionContext.tsx`
- `institutions.service.ts`

### 4.5. Cursos y asignaturas (`/courses`)

- Gestión de cursos y grupos.
- Administración de grados y grupos como `5B` y `9A`.
- Administración de asignaturas.
- Asociación de materias con instituciones.
- Filtrado por colegio.

### 4.6. Mis estudiantes (`/students`)

- Registro de estudiantes.
- Edición de información.
- Búsqueda de estudiantes.
- Consulta de ficha individual.
- Visualización del promedio académico.
- Consulta de inasistencias.

### 4.7. Control de asistencia (`/attendance`)

- Selección de asignatura.
- Selección de fecha.
- Registro rápido de asistencia.
- Guardado de asistencia en lote.
- Consulta del historial.

Estados de asistencia:

| Código | Descripción |
|---|---|
| P | Presente |
| A | Ausente |
| T | Tarde |
| E | Excusa |

Endpoint previsto para el registro en lote:

```http
POST /api/attendance/batch
```

### 4.8. Planilla de calificaciones (`/grades`)

- Tabla interactiva de calificaciones.
- Gestión de periodos académicos del 1 al 4.
- Registro y modificación de notas.
- Validación en tiempo real.
- Validación según la escala de cada institución.
- Visualización del nivel de desempeño calculado por FastAPI.

### 4.9. Calendario y entregas (`/deliverables`)

- Visualización cronológica de actividades.
- Filtrado por institución.
- Filtrado por estado.
- Creación rápida de entregas.
- Seguimiento de actividades pendientes.
- Actualización del estado a `ENTREGADO`.

### 4.10. Material de estudio (`/materials`)

- Registro de recursos académicos.
- Administración de materiales por asignatura.
- Consulta de enlaces.
- Validación de URL seguras.
- Apertura segura de recursos externos.

Los enlaces externos deben utilizar:

```tsx
<a
  href={url}
  target="_blank"
  rel="noopener noreferrer"
>
  Consultar material
</a>
```

La URL debe validarse antes de utilizarse en el atributo `href`.

### 4.11. Reportes y auditoría (`/reports`)

- Generación de reportes académicos.
- Descarga de archivos CSV.
- Filtrado de reportes por institución.
- Consulta del historial de operaciones.
- Visualización de registros `audit_logs`.
- Consulta de auditoría en modo de solo lectura.

---

## 5. Seguridad en React + Vite y checklist ISO

Los siguientes criterios corresponden a los requisitos de calidad,
seguridad, mantenibilidad y pruebas que deben verificarse durante
el desarrollo del proyecto.

### 5.1. ISO/IEC 27001 — Seguridad de la información

#### Gestión de autenticación

- [ ] Mantener el JWT exclusivamente en memoria mediante `AuthContext`.
- [ ] Evitar el almacenamiento del JWT en `localStorage`.
- [ ] Evitar el almacenamiento del JWT en `sessionStorage`.
- [ ] Gestionar correctamente las sesiones expiradas.
- [ ] Implementar rutas protegidas.
- [ ] Centralizar el manejo de respuestas HTTP 401.
- [ ] Validar los permisos de acceso desde el backend.

Como alternativa, se podrán utilizar cookies `HttpOnly` administradas
desde FastAPI, implementando las protecciones correspondientes.

#### Prevención de vulnerabilidades XSS

- [ ] Prohibir el uso de `dangerouslySetInnerHTML`.
- [ ] Validar los datos ingresados por el usuario.
- [ ] Validar los enlaces de materiales de estudio.
- [ ] Permitir únicamente protocolos HTTP y HTTPS.
- [ ] Validar las URL tanto en frontend como en backend.
- [ ] Implementar `rel="noopener noreferrer"` en enlaces externos.

#### Variables de entorno

- [ ] Evitar secretos dentro del bundle.
- [ ] Utilizar `VITE_API_URL` para configurar el backend.
- [ ] Evitar almacenar contraseñas en variables públicas.
- [ ] Excluir el archivo `.env` del repositorio.
- [ ] Mantener `.env.example` como plantilla de configuración.

#### Auditoría de dependencias

Ejecutar antes del cierre de cada Sprint:

```bash
npm audit
```

O mediante pnpm:

```bash
pnpm audit
```

Guardar las evidencias correspondientes en:

```text
docs/iso/
```

---

### 5.2. ISO/IEC 25010 — Calidad del producto de software

#### Usabilidad

- [ ] Diseño intuitivo.
- [ ] Navegación consistente.
- [ ] Formularios con mensajes claros.
- [ ] Retroalimentación inmediata al usuario.
- [ ] Confirmación de operaciones importantes.
- [ ] Accesibilidad mediante teclado.

#### Compatibilidad

- [ ] Diseño responsivo para computadores.
- [ ] Diseño responsivo para dispositivos móviles.
- [ ] Compatibilidad con navegadores modernos.
- [ ] Consistencia visual con las aplicaciones de Escritorio y Móvil.

#### Fiabilidad

- [ ] Manejo de errores de conexión.
- [ ] Recuperación ante fallos de red.
- [ ] Indicadores de carga.
- [ ] Manejo de listas vacías.
- [ ] Opción de reintentar operaciones.

Los estados visuales se centralizan mediante el componente:

```text
StateFeedback.tsx
```

Estados contemplados:

| Estado | Funcionalidad |
|---|---|
| Loading | Indica que la información se está cargando. |
| Empty | Informa que no existen registros disponibles. |
| Error | Comunica que ocurrió un problema. |
| Retry | Permite realizar nuevamente la operación. |

---

### 5.3. ISO/IEC/IEEE 29119 — Pruebas de software

El proyecto contempla la implementación de pruebas automatizadas
mediante Vitest y Testing Library.

#### Pruebas unitarias

- [ ] Validación de rangos de calificaciones.
- [ ] Validación de enlaces seguros.
- [ ] Validación de campos obligatorios.
- [ ] Validación de funciones puras.
- [ ] Manejo de errores HTTP.
- [ ] Manejo de respuestas 401.
- [ ] Manejo de errores de conexión.

#### Pruebas de componentes

- [ ] Formulario de autenticación.
- [ ] Registro de usuarios.
- [ ] Componentes del Dashboard.
- [ ] Formularios de instituciones.
- [ ] Rutas protegidas.
- [ ] Planilla de calificaciones.
- [ ] Estados de carga y error.

#### Archivos de pruebas identificados

```text
tests/
├── setup.ts
└── validators.test.ts
```

#### Archivos de pruebas propuestos

```text
tests/
├── apiClient.test.ts
├── AuthCredentialsForm.test.tsx
├── LoginPage.test.tsx
├── DashboardPage.test.tsx
├── InstitutionsPage.test.tsx
├── ProtectedRoute.test.tsx
└── StateFeedback.test.tsx
```

Las evidencias de cobertura se almacenarán en:

```text
docs/metricas/cov-web/
```

---

### 5.4. Clean Code — Código limpio

El desarrollo del frontend debe mantener los siguientes criterios:

- [ ] Componentes pequeños, preferiblemente inferiores a 150 líneas.
- [ ] Aplicación del principio de responsabilidad única.
- [ ] Separación entre lógica de presentación y acceso a datos.
- [ ] Nombres descriptivos de variables, funciones y componentes.
- [ ] Eliminación de código duplicado.
- [ ] Reutilización de componentes.
- [ ] Funciones pequeñas y de responsabilidad específica.
- [ ] TypeScript en modo estricto.
- [ ] Evitar el uso del tipo `any`.
- [ ] Evitar peticiones `fetch` directamente en JSX.
- [ ] Centralizar las peticiones HTTP en los servicios.
- [ ] Encapsular los estilos mediante CSS Modules.
- [ ] Controlar la complejidad del código mediante ESLint.
- [ ] Eliminar importaciones y variables sin utilizar.

Las evidencias del análisis estático se almacenarán en:

```text
docs/clean-code/
```

---

## 6. Comandos de ejecución y generación de evidencias (`docs/`)

Los siguientes comandos permiten instalar, configurar, ejecutar,
analizar y compilar el cliente web de Teacher Assistant.

Se pueden utilizar npm o pnpm, manteniendo un único gestor de
dependencias durante el proceso de desarrollo.

### 6.1. Requisitos previos

- Node.js compatible con la versión instalada de Vite.
- npm o pnpm.
- Visual Studio Code.
- Git.
- Backend FastAPI disponible para las pruebas de integración.

Verificar las versiones instaladas:

```bash
node --version
npm --version
git --version
```

### 6.2. Ingresar al directorio del proyecto

Desde la raíz del proyecto:

```bash
cd Front/web-react
```

### 6.3. Instalar dependencias

```bash
npm install
```

Alternativamente:

```bash
pnpm install
```

### 6.4. Configurar variables de entorno

En Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

En Linux, macOS o Git Bash:

```bash
cp .env.example .env
```

Configurar el archivo `.env`:

```env
VITE_API_URL=http://localhost:8000
```

> Nunca subir el archivo `.env` al repositorio.

### 6.5. Levantar el servidor de desarrollo

```bash
npm run dev
```

Alternativamente:

```bash
pnpm dev
```

Acceder desde el navegador:

```text
http://localhost:5173
```

Si el puerto se encuentra ocupado, utilizar la dirección indicada
por Vite en la terminal.

### 6.6. Crear directorios para las evidencias

Ejecutar desde la carpeta `web-react` en PowerShell:

```powershell
New-Item -ItemType Directory -Force -Path ../docs/clean-code
New-Item -ItemType Directory -Force -Path ../docs/metricas
New-Item -ItemType Directory -Force -Path ../docs/iso
```

### 6.7. Evidencia Clean Code — Capítulo 2.2

Ejecutar el análisis estático mediante ESLint:

```bash
npm run lint
```

Guardar la evidencia en PowerShell:

```powershell
npm run lint *> ../docs/clean-code/web_eslint_despues.txt
```

Consultar el resultado:

```powershell
Get-Content ../docs/clean-code/web_eslint_despues.txt
```

### 6.8. Evidencia de pruebas y cobertura ISO 29119 — Capítulo 2.4

Ejecutar las pruebas unitarias:

```bash
npm test
```

Ejecutar las pruebas con cobertura:

```bash
npm test -- --run --coverage
```

Para generar el informe debe estar instalado el proveedor de
cobertura correspondiente de Vitest.

Copiar las evidencias de cobertura mediante PowerShell:

```powershell
New-Item -ItemType Directory -Force -Path ../docs/metricas/cov-web

Copy-Item -Path ./coverage/* `
  -Destination ../docs/metricas/cov-web/ `
  -Recurse -Force
```

### 6.9. Evidencia de seguridad de dependencias ISO 27001 — Capítulo 2.3

Ejecutar la auditoría de dependencias:

```bash
npm audit
```

Guardar el resultado mediante PowerShell:

```powershell
npm audit *> ../docs/iso/security_audit_web.txt
```

Consultar el informe:

```powershell
Get-Content ../docs/iso/security_audit_web.txt
```

### 6.10. Verificar el tipado de TypeScript

```bash
npx tsc -b
```

### 6.11. Verificar compilación de producción

```bash
npm run build
```

La compilación de Vite genera por defecto la carpeta:

```text
dist/
```

### 6.12. Previsualizar la aplicación compilada

Si el script `preview` se encuentra definido en `package.json`:

```bash
npm run preview
```

---

## 7. Resumen de comandos

| Comando | Descripción |
|---|---|
| `npm install` | Instala las dependencias del proyecto. |
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run lint` | Ejecuta el análisis estático del código. |
| `npm test` | Ejecuta las pruebas automatizadas. |
| `npm test -- --run --coverage` | Ejecuta pruebas y genera cobertura. |
| `npm audit` | Audita las vulnerabilidades de las dependencias. |
| `npx tsc -b` | Verifica la compilación TypeScript. |
| `npm run build` | Genera la compilación de producción. |
| `npm run preview` | Previsualiza la aplicación compilada. |

> Los scripts deben encontrarse configurados en el archivo `package.json`.

---

## 8. Estructura de evidencias de calidad

La estructura prevista para almacenar las evidencias generadas
durante el desarrollo es la siguiente:

```text
Front/
├── web-react/
│   ├── src/
│   ├── tests/
│   └── package.json
│
└── docs/
    ├── clean-code/
    │   └── web_eslint_despues.txt
    │
    ├── iso/
    │   └── security_audit_web.txt
    │
    └── metricas/
        └── cov-web/
            └── index.html
```

Estos archivos permiten documentar los resultados obtenidos durante
las actividades de análisis estático, auditoría de dependencias
y ejecución de pruebas automatizadas.

---

## 9. Arquitectura de comunicación

El cliente web mantiene una separación entre la interfaz gráfica,
la administración del estado, los servicios y la comunicación
con el backend.

```mermaid
flowchart TD
    A[Usuario docente] --> B[Aplicación React]
    B --> C[App.tsx y rutas]
    C --> D[Páginas]
    D --> E[Componentes reutilizables]
    D --> F[React Context]
    D --> G[Servicios]
    F --> G
    G --> H[apiClient.ts]
    H --> I[API REST FastAPI]
    I --> J[Base de datos PostgreSQL]
    G -. Desarrollo simulado .-> K[mockApi.ts]
```

La arquitectura propuesta permite mantener bajo acoplamiento entre
los componentes, facilitar las pruebas automatizadas y permitir
la incorporación progresiva de nuevas funcionalidades.

---

## 10. Objetivo de calidad del proyecto

Teacher Assistant busca proporcionar una herramienta de gestión
académica intuitiva, segura, mantenible y multiplataforma que permita
a los docentes optimizar sus actividades administrativas y académicas.

El desarrollo del cliente web se orienta mediante los siguientes
estándares y buenas prácticas:

- ISO 9001 — Gestión de la calidad.
- ISO/IEC 27001 — Seguridad de la información.
- ISO/IEC 25010 — Calidad del producto de software.
- ISO/IEC/IEEE 29119 — Pruebas de software.
- Clean Code — Código limpio y mantenible.
- Principios SOLID — Diseño modular y separación de responsabilidades.

La implementación y el cumplimiento de estos criterios deberán
respaldarse mediante pruebas, revisiones técnicas y evidencias
documentadas durante el ciclo de desarrollo del software.

---

**Proyecto:** Teacher Assistant

**Módulo:** Cliente Web

**Arquitectura:** Single Page Application (SPA)

**Tecnologías:** React 19 + Vite + TypeScript

**Backend:** Python + FastAPI

**Estado:** En desarrollo