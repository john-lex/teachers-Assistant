# Clientes Móvil y Escritorio — Kotlin (Compose Multiplatform)

## 1. Responsabilidad del Entorno
Construir desde una **única base de código compartida (`commonMain`)** las aplicaciones compiladas de **Móvil Android (`.apk`)** y **Escritorio (`.jar` / `.exe`)**, garantizando **100 % de paridad funcional** con el cliente Web y consumiendo exclusivamente la API REST `/api/v1` de Python.

### Diseño Adaptativo (1 Código, 2 Experiencias Nativas)
El componente `AdaptiveScaffold` ajusta la interfaz según el ancho de pantalla:
- **Móvil (`width < 700.dp`):** Barra inferior (`NavigationBar`), listas verticales optimizadas para uso rápido en el aula y filtro de colegios en *chips* horizontales.
- **Escritorio (`width >= 700.dp`):** Menú lateral permanente (`NavigationRail`), tablas amplias para planillas de calificaciones y vista dividida para calendario/entregas.

---

## 2. Reparto Interno del Subequipo Kotlin (2 Integrantes)

| Responsable | Módulos y Pantallas Asignadas | Entregables Técnicos |
| :--- | :--- | :--- |
| **Integrante Kotlin A (Core + Flujo de Aula + Móvil)** | `ApiClient` (Ktor + Bearer token), `SessionManager`, `FakeTeacherRepository`, `LoginScreen`, `InstitutionsScreen` + barra filtro multi-colegio, `DashboardScreen`, `CoursesSubjectsScreen`, `StudentsScreen`, `AttendanceScreen` | Pruebas en `commonTest` de sus ViewModels, reporte `Detekt` y compilación de `releases/teacher-assistant-mobile.apk`. |
| **Integrante Kotlin B (Gestión + Adaptación Escritorio)** | `AdaptiveScaffold` (Móvil/Escritorio), `GradesSheetScreen`, `DeliverablesCalendarScreen`, `MaterialsScreen`, `ReportsAuditScreen` (exportación CSV + visor `audit_logs`) | Tablas responsivas para PC, pruebas unitarias de validadores/ViewModels en `commonTest` y compilación de `releases/teacher-assistant-desktop.jar` (o `.exe`). |

---

## 3. Stack Tecnológico
- **Lenguaje y UI:** Kotlin 2.0+ con **Compose Multiplatform** (Material 3)
- **Targets:** `androidTarget` (`minSdk = 26`, `targetSdk = 34`) y `jvm("desktop")` (JDK 17/21)
- **Red y Serialización:** Ktor Client (`CIO` / `OkHttp`) + `kotlinx.serialization` + Coroutines (`StateFlow`)
- **Calidad y Pruebas:** `kotlin.test` / JUnit, `kotlinx-coroutines-test`, Detekt, ktlint

---

## 4. Estructura Interna (`composeApp/src/`)
```text
composeApp/src/
├── commonMain/kotlin/com/teacherassistant/
│   ├── data/
│   │   ├── remote/            # ApiClient (Ktor), ApiConfig (expect), DTOs (@Serializable)
│   │   └── repository/        # TeacherRepository (interfaz), KtorTeacherRepository, FakeTeacherRepository
│   ├── domain/
│   │   └── validators/        # Validadores puros (rango de nota según colegio, URL segura)
│   └── ui/
│       ├── theme/             # Paleta lila/morada Material 3 de Teacher Assistant
│       ├── components/        # AdaptiveScaffold, InstitutionFilterChips, Loading/Empty/Error views
│       ├── state/             # Sealed interface UiState<out T>
│       ├── viewmodel/         # Auth, Institution, Dashboard, Course, Student, Attendance, Grade, Deliverable, Material, Report
│       └── screens/           # Las 10 pantallas compartidas (paridad total con web-react)
├── androidMain/kotlin/        # MainActivity, actual ApiConfig (Android), exportador CSV Android
├── desktopMain/kotlin/        # main() JVM, actual ApiConfig (Desktop), selector de archivo CSV
└── commonTest/kotlin/         # Pruebas unitarias compartidas (ISO 29119)
```

---

## 5. Pantallas Compartidas (Paridad Completa)
1. **LoginScreen:** Acceso con correo/contraseña y manejo claro de errores (`401`, red caída).
2. **DashboardScreen:** Saludo con nombre real del docente, botón **Cerrar Sesión** en barra superior, **chips de filtro por colegio**, tarjetas dinámicas (`Clases`, `Estudiantes`, `Pendientes`) y accesos rápidos a todos los módulos.
3. **InstitutionsScreen:** CRUD de colegios con jornada y escala de calificación.
4. **CoursesSubjectsScreen:** CRUD de cursos y asignaturas del colegio seleccionado.
5. **StudentsScreen:** Listado, búsqueda, alta/edición y ficha individual del estudiante.
6. **AttendanceScreen:** Toma rápida por lote (`P`, `A`, `T`, `E`) y consulta de historial.
7. **GradesSheetScreen:** Planilla por periodo (1 a 4) con validación de escala y nivel SIE devuelto por el servidor.
8. **DeliverablesCalendarScreen:** Agenda de entregas institucionales filtrable por colegio/estado y cambio rápido a `ENTREGADO`.
9. **MaterialsScreen:** Gestión de enlaces y guías de clase por asignatura.
10. **ReportsAuditScreen:** Visor de `audit_logs` y descarga/guardado de reporte CSV por colegio.

---

## 6. Configuración de Red Local (`ApiConfig`)
Implementar `expect fun getBaseUrl(): String` para no quemar direcciones IP dentro de las pantallas:
- **Escritorio (`desktopMain`):** `http://127.0.0.1:8000`
- **Emulador Android Studio (`androidMain`):** `http://10.0.2.2:8000`
- **Celular físico Android:** `http://<IP-LOCAL-DEL-PC>:8000` (en la misma red Wi-Fi, habilitando `android:usesCleartextTraffic="true"` únicamente en `src/debug/AndroidManifest.xml`).

---

## 7. Reglas de Código Limpio, Portabilidad e ISO
- **Portabilidad estricta:** Prohibido importar clases de `android.*` (`Context`, `Toast`, `Log`) dentro de `commonMain/`, o fallará la compilación del ejecutable de Escritorio.
- **Arquitectura MVVM:** Los `@Composable` solo reciben `UiState` y disparan eventos; nunca invocan a Ktor directamente.
- **Null-safety:** Prohibido usar `!!`. Usar `?.`, `?:` y manejo seguro con `Result<T>`.
- **ISO 27001 (Seguridad):** Token JWT guardado solo en memoria de sesión y limpiado al cerrar sesión; prohibido imprimir tokens o contraseñas en consola/Logcat.
- **ISO 25010 (Resiliencia):** Toda petición de red captura `IOException`, `401` (redirige a Login) y errores `4xx/5xx`, mostrando mensaje claro con botón *Reintentar*.
- **ISO 29119 (Pruebas):** Pruebas unitarias en `commonTest` para validadores de rango de notas, filtro multi-colegio y transiciones de estado (`Loading -> Success / Error`) de los ViewModels principales usando `FakeTeacherRepository`.

---

## 8. Comandos de Ejecución, Evidencias (`docs/`) y Releases (`/releases`)
```bash
# 1. Ejecutar App de Escritorio en desarrollo
./gradlew :composeApp:run

# 2. Evidencia Clean Code y Complejidad (Cap. 2.2 y 2.4)
./gradlew detekt
# Copiar reporte HTML/TXT generado en composeApp/build/reports/detekt/ a ../docs/clean-code/kotlin_detekt_despues.html

# 3. Evidencia Pruebas Unitarias ISO 29119 (Cap. 2.4)
./gradlew :composeApp:testDebugUnitTest :composeApp:desktopTest
# Copiar reportes de pruebas a ../docs/metricas/kotlin_tests/

# 4. Compilar Instalador Android (.apk) y publicar en /releases
./gradlew :composeApp:assembleDebug
cp composeApp/build/outputs/apk/debug/composeApp-debug.apk ../releases/teacher-assistant-mobile.apk

# 5. Compilar Ejecutable de Escritorio (.jar multiplataforma) y publicar en /releases
./gradlew :composeApp:packageUberJarForCurrentOS
cp composeApp/build/compose/jars/*.jar ../releases/teacher-assistant-desktop.jar

# (Opcional en Windows con JDK 17+) Generar instalador nativo .exe
./gradlew :composeApp:packageExe
```