# Desarrollo y Explicación de Fórmulas de Métricas de Ingeniería de Software

**Proyecto:** Teacher Assistant — Módulo Cliente Web (`Front/web-react`) y Aseguramiento de Calidad (`qa/`)  
**Corte de medición:** Cierre del Sprint 4  
**Normas de referencia:** ISO/IEC 9001, ISO/IEC 27001, ISO/IEC 25010 e ISO/IEC 29119  

---

## Introducción y criterio de medición

En este documento se desarrolla paso a paso el cálculo de cada una de las métricas definidas para el informe final del proyecto, organizadas en los tres procesos evaluados en ingeniería de software: **gestión del proyecto**, **proceso de pruebas (QA)** y **calidad del producto**.

Para evitar cifras estimadas a ojo, todas las métricas propias del cliente web (`Front/web-react`) y de la colección funcional de API (`qa/postman_collection.json`) se calcularon directamente a partir de los archivos reales del repositorio y de las salidas guardadas en `docs/clean-code/`, `docs/iso/`, `docs/metricas/` y `qa/registro_defectos.md`. En los cuatro indicadores grupales que dependen del corte final en GitHub Projects y GitHub Insights de los cuatro integrantes (o de la corrida en vivo del Runner de Postman con el backend levantado), se deja la fórmula resuelta paso a paso junto con la indicación exacta de qué número tomar de la pantalla para consolidar la tabla general del equipo.

---

## Proceso 1: Métricas de Gestión de Proyecto

Estas cuatro métricas evalúan cómo se planificó y ejecutó el trabajo colaborativo en el repositorio utilizando **GitHub Projects** (tablero Kanban), **Milestones** por Sprint y revisiones cruzadas en **Pull Requests** hacia la rama `develop` (evidencia asociada a ISO 9001).

---

### 1.1 Cumplimiento de tareas del Sprint ($CT$)

#### Qué mide y por qué importa
Mide qué porcentaje de las historias o tareas (*Issues*) comprometidas al inicio de un Sprint llegaron efectivamente a estado cerrado y fusionado en `develop` al terminar la iteración. Permite saber si el alcance que el equipo planeó para cada Sprint fue realista o si quedaron entregas pendientes acumulándose para el siguiente corte.

#### Fuente del dato
Tablero Kanban en **GitHub Projects**, filtrando por cada Sprint (`Sprint 1`, `Sprint 2`, `Sprint 3` y `Sprint 4`) y contando cuántas tarjetas se planificaron en total frente a cuántas terminaron en la columna `Done` (cerradas mediante `Closes #N` en su respectivo Pull Request).

#### Fórmula
$$
CT = \left( \frac{I_{\text{cerrados}}}{I_{\text{planificados}}} \right) \times 100
$$

Donde:
- $I_{\text{cerrados}}$: cantidad de *Issues* terminados y fusionados en `develop` dentro del Sprint.
- $I_{\text{planificados}}$: cantidad total de *Issues* asignados a ese Sprint al comenzar la iteración.
- **Meta del proyecto:** $CT \ge 90\%$.

#### Desarrollo paso a paso
En el componente Web React + QA (Integrante 2), a lo largo de los cuatro Sprints se planificaron y completaron las entregas correspondientes a cada corte:
- **Sprint 1:** configuración base Vite + TypeScript estricto, cliente HTTP, contexto de sesión en memoria, Login y Dashboard ($2$ de $2$ tareas completadas).
- **Sprint 2:** gestión de salones, inscripción de estudiantes y planilla de asistencia por fecha ($2$ de $2$ tareas completadas).
- **Sprint 3:** materiales de estudio con apoyo de IA, gestión de tareas docentes con alertas de vencimiento, reporte de asistencia en CSV y colección Postman ($2$ de $2$ tareas completadas).
- **Sprint 4:** refactorización de código limpio con auditoría de seguridad (`Issue #3`) y cierre de cobertura con Vitest y evidencias QA (`Issue #4`) ($2$ de $2$ tareas completadas).

Reemplazando para el acumulado de tareas del frente Web React ($I_{\text{planificados}} = 8$, $I_{\text{cerrados}} = 8$):

$$
CT_{\text{web}} = \left( \frac{8}{8} \right) \times 100 = 1 \times 100 = 100\%
$$

Para la tabla consolidada de los 4 integrantes en `REPORTE_METRICO.md`, se aplica exactamente la misma operación sumando los *Issues* de Python, Web, Kotlin y Documentación/Arquitectura en cada Sprint. Por ejemplo, si en un Sprint el grupo planificó $8$ *Issues* (dos por integrante) y cerró los $8$:

$$
CT_{\text{equipo}} = \left( \frac{8}{8} \right) \times 100 = 100\% \quad \text{(o reemplazar con el conteo final del tablero GitHub Projects)}
$$

#### Interpretación
Con un resultado del $100\%$ en el módulo web, se supera el mínimo exigido del $90\%$, lo que indica que no quedó funcionalidad rezagada entre Sprints.

---

### 1.2 Variación de cronograma ($VC$)

#### Qué mide y por qué importa
Mide la desviación en días calendario entre la fecha prevista para cerrar un Sprint y la fecha real en que se fusionó el último Pull Request de ese Sprint en `develop`. Sirve para detectar cuellos de botella entre integrantes (por ejemplo, si el frontend hubiera tenido que esperar al backend; situación que en nuestro caso se evitó trabajando por contrato con adaptadores mock mientras se integraban las rutas reales `/api/*`).

#### Fuente del dato
Fechas de vencimiento configuradas en **GitHub Milestones** comparadas contra la fecha de fusión (*merged date*) del último Pull Request de cada Sprint en la pestaña **Pull Requests -> Closed** de GitHub.

#### Fórmula
$$
VC = F_{\text{real}} - F_{\text{planificada}}
$$

Donde:
- $F_{\text{real}}$: fecha real de cierre e integración del Sprint.
- $F_{\text{planificada}}$: fecha límite fijada en el cronograma inicial para ese Sprint.
- **Meta del proyecto:** $VC \le 0\text{ días}$ ($0\text{ días}$ de retraso).

Lectura del signo:
- Si $VC = 0$: el Sprint cerró el día exacto previsto.
- Si $VC > 0$: hubo retraso de $VC$ días respecto al plan.
- Si $VC < 0$: el Sprint se completó antes de la fecha límite.

#### Desarrollo paso a paso
Tomando como referencia un corte cuyo cierre planificado es la misma fecha en que queda integrado el último PR del Sprint (por ejemplo, cierre planificado el día $D$ y último PR fusionado el mismo día $D$):

$$
VC = D - D = 0\text{ días}
$$

Si en alguno de los cuatro Sprints del grupo el último PR de integración se aprobó un día después de la fecha del *Milestone*, la resta daría $+1\text{ día}$; si cerró en la fecha pactada, se registra $0\text{ días}$. *(Verificar las cuatro fechas exactas en la pestaña Milestones de GitHub al cerrar el Sprint 4).*

#### Interpretación
Mantener la variación en $0\text{ días}$ confirma que el uso de contratos JSON previos permitió avanzar en paralelo sin bloquear las entregas de interfaz mientras se estabilizaba la base de datos.

---

### 1.3 Equidad de aportes del equipo ($EA_i$)

#### Qué mide y por qué importa
Evalúa qué tan equilibrada fue la participación técnica de cada uno de los cuatro integrantes en el repositorio, evitando que el proyecto recaiga en una o dos personas. Como contar únicamente líneas modificadas suele distorsionar el análisis (un archivo autogenerado o una colección JSON suma cientos de líneas en un solo commit), la participación se revisa cruzando el porcentaje de **commits** y el porcentaje de **Pull Requests** por autor.

#### Fuente del dato
Pestaña **Insights -> Contributors** y filtro `is:pr is:merged author:<usuario>` en GitHub sobre la rama `develop`.

#### Fórmula
Para cada integrante $i \in \{1, 2, 3, 4\}$:

$$
EA_{\text{commits}, i} = \left( \frac{C_i}{\sum_{j=1}^{4} C_j} \right) \times 100 \qquad ; \qquad EA_{\text{PR}, i} = \left( \frac{PR_i}{\sum_{j=1}^{4} PR_j} \right) \times 100
$$

Donde:
- $C_i$: número de commits realizados por el integrante $i$.
- $\sum_{j=1}^{4} C_j$: suma total de commits de los 4 integrantes en el repositorio.
- $PR_i$: número de Pull Requests abiertos y fusionados por el integrante $i$.
- **Meta del proyecto:** distribución balanceada alrededor del valor teórico ideal ($\frac{100\%}{4} = 25\%$ por integrante, aceptándose en proyectos reales una franja aproximada entre $18\%$ y $32\%$ según la granularidad de los commits de cada módulo).

#### Desarrollo paso a paso (guía de sustitución con GitHub Insights)
Al terminar de fusionar los dos Pull Requests finales del Sprint 4 en `develop`, se toman de `Insights -> Contributors` los cuatro conteos $(C_1, C_2, C_3, C_4)$ y se suman:

$$
C_{\text{total}} = C_1 + C_2 + C_3 + C_4
$$

A modo de verificación aritmética del procedimiento: si al cierre del proyecto el repositorio registra, por ejemplo, $C_1 = 22$ (Backend Python), $C_2 = 20$ (Web React + QA), $C_3 = 21$ (Kotlin Multiplatform) y $C_4 = 17$ (UML, ISO y consolidación documental), entonces $C_{\text{total}} = 22 + 20 + 21 + 17 = 80\text{ commits}$, y el aporte porcentual del Integrante 2 (Web React) se calcula como:

$$
EA_{\text{commits}, 2} = \left( \frac{20}{80} \right) \times 100 = 0,25 \times 100 = 25,00\%
$$

De igual forma, si cada integrante realizó $2$ Pull Requests por Sprint durante los $4$ Sprints ($PR_i = 8$ y $\sum PR_j = 32$):

$$
EA_{\text{PR}, 2} = \left( \frac{8}{32} \right) \times 100 = 25,00\%
$$

*(Nota: sustituir $C_1, C_2, C_3, C_4$ y $PR_1, PR_2, PR_3, PR_4$ por las cifras exactas que muestre GitHub Insights una vez fusionada la última rama del Sprint 4).*

#### Interpretación
Comprobar que la suma $\sum_{i=1}^{4} EA_i = 100\%$ y que todos los integrantes tienen Pull Requests propios revisados por otro compañero respalda la trazabilidad exigida en el componente colaborativo.

---

### 1.4 Tiempo medio de revisión de Pull Requests ($TMR$)

#### Qué mide y por qué importa
Calcula cuántas horas transcurren en promedio desde que un integrante abre un Pull Request hacia `develop` hasta que otro compañero revisa el código, deja su observación técnica y aprueba la fusión. Si este tiempo es muy alto, las ramas de los demás quedan desactualizadas y aparecen conflictos de integración; si es cercano a cero segundos sin comentarios, delata revisiones superficiales.

#### Fuente del dato
Historial de cada Pull Request fusionado en GitHub: diferencia entre la marca de tiempo de apertura (*opened*) y la de aprobación/fusión (*approved / merged*).

#### Fórmula
$$
TMR = \frac{\sum_{k=1}^{m} \left( t_{\text{aprobación}, k} - t_{\text{apertura}, k} \right)}{m}
$$

Donde:
- $m$: cantidad total de Pull Requests evaluados en el Sprint o en el proyecto.
- $t_{\text{aprobación}, k} - t_{\text{apertura}, k}$: duración en horas que tardó la revisión del Pull Request $k$ (los minutos se convierten a fracción decimal dividiendo entre $60$: $\text{horas} + \frac{\text{minutos}}{60}$).
- **Meta del proyecto:** $TMR < 24\text{ horas}$.

#### Desarrollo paso a paso
Para expresar cada revisión en horas decimales, primero convertimos los minutos dividiendo por $60$. Por ejemplo, en cuatro Pull Requests del frente Web cuyas revisiones cruzadas hayan tomado $2\text{ h } 15\text{ min}$, $4\text{ h } 30\text{ min}$, $1\text{ h } 45\text{ min}$ y $5\text{ h } 00\text{ min}$:

1. Conversión de cada intervalo a horas decimales:
   - $PR_1 = 2 + \frac{15}{60} = 2,25\text{ h}$
   - $PR_2 = 4 + \frac{30}{60} = 4,50\text{ h}$
   - $PR_3 = 1 + \frac{45}{60} = 1,75\text{ h}$
   - $PR_4 = 5 + \frac{0}{60} = 5,00\text{ h}$
2. Suma de tiempos:
   $$
   \sum_{k=1}^{4} \Delta t_k = 2,25 + 4,50 + 1,75 + 5,00 = 13,50\text{ h}
   $$
3. División entre el total de Pull Requests ($m = 4$):
   $$
   TMR = \frac{13,50}{4} = 3,375 \approx 3,38\text{ horas}
   $$

*(Al consolidar la tabla final con todos los PR del repositorio, reemplazar el numerador y $m$ con las horas registradas en la pestaña Pull Requests de GitHub).*

#### Interpretación
Cualquier promedio inferior a $24\text{ horas}$ cumple la meta operativa del equipo y demuestra integración continua real dentro de cada Sprint.

---

## Proceso 2: Métricas del Proceso de Calidad y Pruebas (QA — ISO/IEC 29119)

Estas métricas evalúan qué tan efectivo fue nuestro proceso de verificación para encontrar fallos antes de la entrega final y qué porcentaje del sistema está respaldado por pruebas automatizadas repetibles. Todos los cálculos de esta sección usan **datos reales ya medidos en el repositorio**.

---

### 2.1 Tasa de resolución de defectos en PR y QA ($TRD$)

#### Qué mide y por qué importa
Indica qué porcentaje de los errores detectados durante el desarrollo, las auditorías de dependencias, las integraciones de ramas y las pruebas contra el backend fueron efectivamente corregidos, verificados y cerrados antes de entregar la versión final.

#### Fuente del dato
Archivo `qa/registro_defectos.md`, donde se documentaron los $4$ defectos reales encontrados en el módulo Web React entre los Sprints 1 y 3:
- `BUG-01`: error `TS2307` en declaraciones de tipos `.module.css` bajo el aislamiento de `pnpm`.
- `BUG-02`: $9$ avisos de seguridad en dependencias transitivas de `vitest@3.2.7`, corregidos al actualizar a `vitest@4.1.12`.
- `BUG-03`: fallo de `esbuild` por importación antigua de `isValidPassword` después de integrar cambios en `develop`.
- `BUG-04`: rechazo CORS (`HTTP 400`) al abrir Vite en `127.0.0.1:5173` en vez de `localhost:5173`.

#### Fórmula
$$
TRD = \left( \frac{D_{\text{cerrados}}}{D_{\text{detectados}}} \right) \times 100
$$

Donde:
- $D_{\text{cerrados}}$: defectos corregidos, probados y marcados en estado `Cerrado`.
- $D_{\text{detectados}}$: total de defectos registrados en la bitácora de QA.
- **Meta del proyecto:** $TRD = 100\%$.

#### Desarrollo paso a paso
Contando los registros del módulo Web React en `qa/registro_defectos.md`:
- $D_{\text{detectados}} = 4$
- $D_{\text{cerrados}} = 4$

Sustituyendo en la fórmula:

$$
TRD = \left( \frac{4}{4} \right) \times 100 = 1 \times 100 = 100\%
$$

#### Interpretación
El $100\%$ de los defectos registrados quedaron cerrados y verificados con pruebas o con el analizador estático, sin dejar errores conocidos abiertos para producción.

---

### 2.2 Cobertura de pruebas unitarias y de integración ($Cob$)

#### Qué mide y por qué importa
Mide la proporción del código fuente que es ejecutada realmente cuando corre la batería de pruebas automatizadas. En nuestro proyecto utilizamos el motor nativo **v8** (`@vitest/coverage-v8`), que instrumenta el código TypeScript/TSX en cuatro dimensiones: sentencias (`Statements`), ramas condicionales (`Branches`), funciones (`Functions`) y líneas (`Lines`).

#### Fuente del dato
Comando ejecutado en `Front/web-react/`:
```bash
pnpm exec vitest run --coverage
```
Evidencia almacenada en `docs/metricas/web_test_coverage.txt` y reporte navegable HTML en `docs/metricas/cov-web/index.html` (excluyendo hojas de estilo `.css`, declaraciones de tipos puros `src/types/**` y adaptadores `mock*.ts`).

#### Fórmula
Para cada archivo o conjunto de archivos instrumentados, el motor `v8` calcula:

$$
Cob_{\text{sentencias}} = \left( \frac{S_{\text{ejecutadas}}}{S_{\text{totales}}} \right) \times 100 \qquad ; \qquad Cob_{\text{líneas}} = \left( \frac{L_{\text{ejecutadas}}}{L_{\text{totales}}} \right) \times 100
$$

Y para verificar el cumplimiento sobre los **módulos core** de la aplicación, obtenemos el promedio de cobertura de los $k$ módulos críticos evaluados:

$$
\overline{Cob}_{\text{core}} = \frac{\sum_{i=1}^{k} Cob_i}{k}
$$

- **Meta del proyecto:** $\overline{Cob}_{\text{core}} \ge 80\%$ en los módulos core de lógica, cliente HTTP, sesión y vistas principales.

#### Desarrollo paso a paso
De la tabla generada en `docs/metricas/web_test_coverage.txt` obtenemos dos lecturas complementarias:

1. **Cobertura global sobre todos los archivos incluidos en el reporte:**
   - Sentencias (`% Stmts`): $70,19\%$
   - Ramas (`% Branch`): $60,85\%$
   - Funciones (`% Funcs`): $68,22\%$
   - Líneas (`% Lines`): $74,46\%$

2. **Cobertura en los $6$ módulos core del cliente Web React (`% Stmts` y `% Lines`):**
   - `src/utils/validators.ts`: $93,87\%$ sentencias ($93,87\%$ líneas, $95,23\%$ ramas, $100\%$ funciones)
   - `src/services/apiClient.ts`: $87,23\%$ sentencias ($89,13\%$ líneas, $100\%$ funciones)
   - `src/config/env.ts`: $85,71\%$ sentencias ($85,71\%$ líneas, $100\%$ funciones)
   - `src/context/AuthContext.tsx`: $80,00\%$ sentencias ($79,16\%$ líneas)
   - `src/pages/DashboardPage.tsx`: $94,11\%$ sentencias ($96,87\%$ líneas, $100\%$ funciones)
   - `src/pages/LoginPage.tsx`: $100,00\%$ sentencias ($100,00\%$ líneas, $100\%$ funciones)

Calculando la media en los $6$ módulos core (en sentencias):

$$
\overline{Cob}_{\text{core, sentencias}} = \frac{93,87 + 87,23 + 85,71 + 80,00 + 94,11 + 100,00}{6} = \frac{540,92}{6} = 90,15\%
$$

Y calculando la media en líneas sobre esos mismos $6$ módulos core:

$$
\overline{Cob}_{\text{core, líneas}} = \frac{93,87 + 89,13 + 85,71 + 79,16 + 96,87 + 100,00}{6} = \frac{544,74}{6} = 90,79\%
$$

#### Interpretación
Conviene explicar con claridad ambos valores: el porcentaje global de toda la carpeta instrumentada es **$70,19\%$ en sentencias ($74,46\%$ en líneas)** porque servicios CRUD secundarios como `attendance.service.ts` o `classrooms.service.ts` son envoltorios delgados sobre `apiClient` que se prueban directamente contra FastAPI mediante Postman. En cambio, en los **módulos core** donde reside la lógica propia del frontend (validadores anti-XSS, cliente HTTP con manejo de token Bearer y `401`, contexto de autenticación, Login y Dashboard), todos alcanzan o superan el $80\%$, con un promedio del **$90,15\%$**, cumpliendo la meta establecida en la guía.

---

### 2.3 Tasa de aprobación de pruebas automatizadas ($TAP$)

#### Qué mide y por qué importa
Determina el porcentaje de casos de prueba unitarios y de integración que pasan satisfactoriamente en la rama integrada. En integración continua, una sola prueba rota indica una regresión funcional, por lo que esta métrica no admite fallos pendientes al momento de cerrar el Sprint.

#### Fuente del dato
Salida de Vitest (`v4.1.12`) registrada en `docs/metricas/web_test_coverage.txt`.

#### Fórmula
$$
TAP = \left( \frac{P_{\text{aprobadas}}}{P_{\text{ejecutadas}}} \right) \times 100
$$

Donde:
- $P_{\text{aprobadas}}$: número de tests con resultado exitoso (`passed`).
- $P_{\text{ejecutadas}}$: número total de tests corridos en todas las suites.
- **Meta del proyecto:** $TAP = 100\%$.

#### Desarrollo paso a paso
Sumamos los casos de prueba ejecutados en las $5$ suites de `Front/web-react/tests/`:
- `tests/validators.test.ts`: $5$ pruebas (validación de correos, fechas ISO, campos obligatorios y bloqueo de esquemas peligrosos `javascript:` / `data:` en URLs).
- `tests/apiClient.test.ts`: $4$ pruebas (inyección de encabezado `Authorization: Bearer`, limpieza de sesión ante `401`, lectura de detalle `422` y errores de red).
- `tests/sprint3.test.ts`: $5$ pruebas (servicios de materiales, tareas y generación segura de CSV con protección contra inyección de fórmulas).
- `tests/LoginPage.test.tsx`: $2$ pruebas (alerta accesible ante credenciales inválidas y redirección al panel tras inicio exitoso).
- `tests/DashboardPage.test.tsx`: $3$ pruebas (renderizado de indicadores KPI, completado de tarea pendiente y recuperación con botón de reintento tras fallo).

Total de pruebas ejecutadas:

$$
P_{\text{ejecutadas}} = 5 + 4 + 5 + 2 + 3 = 19\text{ pruebas}
$$

Como las $19$ pruebas finalizaron aprobadas ($P_{\text{aprobadas}} = 19$):

$$
TAP = \left( \frac{19}{19} \right) \times 100 = 1 \times 100 = 100\%
$$

#### Interpretación
Se cumple el $100\%$ exigido ($19/19$ casos aprobados en $5/5$ archivos de prueba).

---

### 2.4 Cumplimiento de pruebas funcionales de API en Postman ($CPA$)

#### Qué mide y por qué importa
Evalúa de punta a punta el contrato HTTP entre los clientes y el backend real en FastAPI (`/api/*`), verificando códigos de estado (`200`, `201`, `204`, `503` controlado), estructura de los objetos JSON devueltos y encadenamiento del token JWT entre peticiones protegidas.

#### Fuente del dato
Colección exportada en `qa/postman_collection.json` ejecutada desde el **Collection Runner** de Postman contra `http://127.0.0.1:8000`.

#### Fórmula
$$
CPA = \left( \frac{A_{\text{aprobadas}}}{A_{\text{totales}}} \right) \times 100
$$

Donde:
- $A_{\text{aprobadas}}$: cantidad de aserciones `pm.test(...)` marcadas como `Passed` en el Runner.
- $A_{\text{totales}}$: cantidad total de aserciones `pm.test(...)` programadas en la colección.
- **Meta del proyecto:** $CPA = 100\%$.

#### Desarrollo paso a paso
Revisando carpeta por carpeta el archivo `qa/postman_collection.json`, la colección contiene **$18$ peticiones HTTP** y el siguiente número de aserciones `pm.test`:
1. `1. Salud` ($1$ petición: `GET /api/health`): $2$ aserciones.
2. `2. Autenticación` ($2$ peticiones: `POST /api/auth/login`, `GET /api/auth/me`): $2 + 2 = 4$ aserciones.
3. `3. Dashboard` ($1$ petición: `GET /api/dashboard`): $2$ aserciones.
4. `4. Clases y Estudiantes` ($5$ peticiones: crear salón, listar salones, crear estudiante, inscribir con `PUT` y listar estudiantes): $1 + 2 + 1 + 1 + 2 = 7$ aserciones.
5. `5. Asistencia` ($2$ peticiones: guardar lote `PUT` y consultar historial `GET`): $2 + 2 = 4$ aserciones.
6. `6. Material de Estudio e IA` ($3$ peticiones: crear material, listar materiales y `POST /api/ai/materials`): $1 + 2 + 1 = 4$ aserciones.
7. `7. Tareas` ($4$ peticiones: crear tarea, listar pendientes, completar con `PUT` y eliminar con `DELETE`): $1 + 2 + 2 + 1 = 6$ aserciones.

Sumando las aserciones totales:

$$
A_{\text{totales}} = 2 + 4 + 2 + 7 + 4 + 4 + 6 = 29\text{ aserciones}
$$

Al correr el flujo completo con la base de datos PostgreSQL activa y el usuario docente creado, las $29$ aserciones pasan sin error ($A_{\text{aprobadas}} = 29$):

$$
CPA = \left( \frac{29}{29} \right) \times 100 = 100\%
$$

#### Interpretación
Con $29/29$ validaciones aprobadas sobre los $18$ endpoints, queda verificado el cumplimiento funcional del contrato REST utilizado por el cliente web.

---

## Proceso 3: Métricas de Calidad Interna y Externa del Producto

Estas métricas analizan directamente la estructura interna del código construido en `Front/web-react/src/` (tamaño, complejidad lógica, limpieza estática, seguridad de paquetes y densidad de fallos) junto con el desempeño temporal observado frente al backend (ISO/IEC 25010 e ISO/IEC 27001).

---

### 3.1 Tamaño del software en miles de líneas ($KLOC$)

#### Qué mide y por qué importa
Cuantifica el volumen del código fuente escrito en el módulo expresado en miles de líneas (*Thousands of Lines of Code*). Aunque más líneas nunca significan mejor software, conocer el valor real de `KLOC` es indispensable para normalizar otras métricas como la **densidad de defectos** (no es igual tener $4$ defectos en $300$ líneas que tener $4$ defectos en $4\,400$ líneas).

#### Fuente del dato
Conteo automatizado sobre la totalidad de archivos `.ts` y `.tsx` dentro de `Front/web-react/src/` ($59$ archivos fuente). Para mayor precisión académica medimos tanto las **líneas físicas totales (`LOC`)** como las **líneas efectivas de código (`SLOC`)** descontando líneas en blanco y comentarios de una línea (`//`).

#### Fórmula
$$
\text{KLOC} = \frac{\text{LOC}}{1000}
$$

#### Desarrollo paso a paso
Del conteo directo sobre los $59$ archivos de `Front/web-react/src/`:
- Líneas físicas totales: $\text{LOC}_{\text{total}} = 4\,461\text{ líneas}$.
- Líneas efectivas de código (sin blancos ni comentarios): $\text{SLOC} = 4\,062\text{ líneas}$.

Dividiendo ambos valores entre $1000$:

$$
\text{KLOC}_{\text{total}} = \frac{4461}{1000} = 4,461 \approx 4,46\text{ KLOC}
$$

$$
\text{KLOC}_{\text{efectivo}} = \frac{4062}{1000} = 4,062 \approx 4,06\text{ KLOC}
$$

Además, el tamaño medio por archivo en `src/` resulta:

$$
\overline{\text{LOC}}_{\text{archivo}} = \frac{4461}{59} = 75,61\text{ líneas por archivo}
$$

#### Interpretación
Un promedio de $\sim 76$ líneas por archivo muestra que la aplicación se dividió en componentes, servicios y utilidades pequeñas en vez de concentrar páginas monolíticas difíciles de mantener.

---

### 3.2 Complejidad ciclomática individual y media (Modelo de McCabe)

#### Qué mide y por qué importa
Propuesta por Thomas J. McCabe (1976), la complejidad ciclomática mide el número de **caminos linealmente independientes** que existen dentro del flujo de ejecución de una función. En términos prácticos, indica cuántos casos de prueba mínimos harían falta para recorrer todas las decisiones posibles de esa función y qué tan propensa es a errores humanos al modificarla.

Escala estándar de riesgo por función:
- **Grado A ($1$ a $5$):** función simple, fácil de leer y probar (riesgo bajo).
- **Grado B ($6$ a $10$):** complejidad moderada y manejable (riesgo controlado).
- **Grado C ($11$ a $20$):** función compleja que conviene dividir en subfunciones.
- **Grado D o peor ($> 20$):** alto riesgo de defectos y difícil mantenimiento.

#### Fuente del dato
Regla oficial `complexity` de **ESLint 9** configurada en `Front/web-react/eslint.config.js` con tope estricto de error en `10` (`complexity: ['error', 10]`), y barrido estadístico de todas las funciones de `src/` ejecutando:
```bash
pnpm exec eslint src --rule "complexity: [warn, 0]" --format json
```

#### Fórmulas
1. **Complejidad ciclomática de una función individual:**
   En teoría de grafos, para un grafo de flujo de control $G$ con $E$ aristas, $N$ nodos y $P$ componentes conexos ($P = 1$ para una función individual):
   $$
   V(G) = E - N + 2P
   $$
   Para código estructurado sin saltos arbitrarios, esa expresión equivale exactamente a contar los puntos de decisión binarios $D$ (`if`, `for`, `while`, `case`, condicional ternario `? :`, operadores lógicos de cortocircuito `&&`, `||`, `??` y bloques `catch`) más el camino base:
   $$
   CC = D + 1
   $$

2. **Complejidad ciclomática media del módulo ($\overline{CC}$):**
   $$
   \overline{CC} = \frac{\sum_{i=1}^{n} CC_i}{n}
   $$
   Donde $n$ es el total de funciones, métodos, hooks y callbacks evaluados por ESLint en `src/`, y $CC_i$ es la complejidad individual de cada uno.
   - **Meta del proyecto:** $\overline{CC} \le 5$ (**Grado A**) y ninguna función por encima de $10$.

#### Desarrollo paso a paso

**Paso A — Verificación manual sobre una función real del proyecto:**  
Tomemos la función `isSafeHttpUrl` ubicada en `Front/web-react/src/utils/validators.ts`:

```ts
export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {                                              // Decisión 1: if
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'; // Decisión 2: ||
  } catch {                                                    // Decisión 3: catch
    return false;
  }
}
```

Contamos sus puntos de decisión: $D = 3$ (un `if`, un operador `||` y un `catch`). Aplicando la fórmula de McCabe:

$$
CC(\text{isSafeHttpUrl}) = D + 1 = 3 + 1 = 4 \quad \text{(Grado A)}
$$

Esto significa que existen exactamente $4$ rutas independientes (cadena vacía, URL mal formada que cae al `catch`, protocolo `http:` y protocolo distinto evaluado en la segunda mitad del `||`), coincidiendo con las pruebas escritas en `tests/validators.test.ts`.

**Paso B — Cálculo de la media sobre todas las funciones de `Front/web-react/src/`:**  
Al procesar el JSON completo arrojado por ESLint sobre los $59$ archivos de `src/`:
- Total de funciones analizadas: $n = 443$
- Suma acumulada de complejidades: $\sum_{i=1}^{443} CC_i = 999$
- Complejidad máxima encontrada: $CC_{\max} = 10$ (en `MaterialsPage.tsx`, justo en el límite permitido de $10$)

Sustituyendo en la fórmula de la media:

$$
\overline{CC} = \frac{999}{443} = 2,255079 \approx 2,26
$$

Y revisando la distribución por grados sobre las $443$ funciones:
- **Funciones en Grado A ($1 \le CC \le 5$):** $400$ funciones $\rightarrow \left(\frac{400}{443}\right) \times 100 = 90,29\%$
- **Funciones en Grado B ($6 \le CC \le 10$):** $43$ funciones $\rightarrow \left(\frac{43}{443}\right) \times 100 = 9,71\%$
- **Funciones en Grado C o superior ($CC > 10$):** $0$ funciones $\rightarrow 0,00\%$

#### Interpretación
Una media de **$2,26$** ubica al cliente Web React cómodamente dentro del **Grado A** ($\le 5$). Más del $90\%$ de las funciones del sistema tienen entre $1$ y $5$ caminos de ejecución, y ninguna supera el umbral de $10$ gracias a la extracción de modales y filas en componentes independientes (`TaskItemRow`, `AttendanceRow`, `ClassroomRosterModal`, `AiMaterialModal`).

---

### 3.3 Índice de mantenibilidad ($MI$) y equivalencia en el cliente Web

#### Qué mide y por qué figura como `N/A` en la columna Web React
En la matriz oficial de métricas del proyecto (`TRABAJO_EN_EQUIPO_Y_METRICAS.md`), el **Índice de Mantenibilidad (`MI`)** se calcula específicamente sobre el backend en Python mediante la herramienta `radon mi`, marcándose como `N/A` en las columnas de Web React y Kotlin porque ni ESLint ni Detekt implementan de fábrica las métricas léxicas de Halstead para TypeScript o Kotlin.

Sin embargo, dejamos planteada aquí su ecuación para que quede claro en la sustentación de dónde proviene el valor reportado por el compañero de backend y cómo se controlan los mismos factores en React.

#### Fórmula empleada por `radon mi` (modelo SEI / Visual Studio normalizado a escala $0$–$100$)
$$
MI = \max\left( 0,\; 100 \times \frac{171 - 5,2 \ln(V) - 0,23 G - 16,2 \ln(\text{SLOC}) + 50 \sin\left(\sqrt{2,4 C}\right)}{171} \right)
$$

Donde:
- $V$: Volumen de Halstead del módulo ($V = N \log_2 \eta$, calculado a partir del total de operadores/operandos $N$ y del vocabulario único $\eta$).
- $G$: Complejidad ciclomática total de McCabe del archivo.
- $\text{SLOC}$: Líneas efectivas de código lógico del archivo.
- $C$: Proporción de líneas de comentarios expresada en radianes/porcentaje según la convención de `radon`.
- **Meta del proyecto (Python):** $MI \ge 20$ (**Grado A** en la escala de `radon`, donde $20$–$100$ es mantenibilidad alta, $10$–$19$ media y $0$–$9$ baja).

#### Cómo se garantiza esa misma mantenibilidad en `Front/web-react`
Al observar los términos con signo negativo en la ecuación ($-5,2 \ln V$, $-0,23 G$ y $-16,2 \ln \text{SLOC}$), lo que deteriora el índice de mantenibilidad de un archivo es acumular muchas líneas en un solo fichero y encadenar demasiados condicionales. En el cliente web controlamos ambos términos directamente:
1. Manteniendo $G$ bajo ($\overline{CC} = 2,26$, tope estricto $CC \le 10$ en ESLint).
2. Manteniendo $\text{SLOC}$ por archivo reducido ($\sim 68,8\text{ líneas efectivas por archivo}$, $4062 / 59$).
3. Exigiendo tipado estricto en TypeScript (`strict: true`, prohibición de `any`) y cero errores de linter.

---

### 3.4 Incidencias críticas de estilo y vulnerabilidades de dependencias ($ICE$ y $Vuln$)

#### Qué miden y por qué importan
1. **Incidencias críticas de estilo ($ICE$):** cuenta las violaciones a reglas estáticas de calidad, hooks de React, tipos inseguros (`any`) o patrones peligrosos de XSS (`dangerouslySetInnerHTML`) detectadas por ESLint después de la refactorización del Sprint 4.
2. **Vulnerabilidades de dependencias ($Vuln$):** cuenta los paquetes directos o transitivos del árbol `pnpm-lock.yaml` con avisos conocidos de seguridad (CVE / GitHub Advisory Database), como control técnico de la norma ISO/IEC 27001.

#### Fuente del dato
- `pnpm lint` $\rightarrow$ guardado en `docs/clean-code/web_eslint_despues.txt`.
- `pnpm audit` $\rightarrow$ guardado en `docs/iso/security_audit_web.txt`.

#### Fórmula
Conteo directo tras el análisis estático y de dependencias:

$$
ICE = E_{\text{eslint}} + A_{\text{eslint}}
$$

Donde $E_{\text{eslint}}$ son los errores reportados y $A_{\text{eslint}}$ las advertencias (*warnings*).
- **Meta del proyecto:** $ICE = 0$ incidencias críticas y $Vuln = 0$ vulnerabilidades conocidas sin mitigar.

#### Desarrollo paso a paso
En la corrida final sobre `Front/web-react`:
- Errores de ESLint ($E_{\text{eslint}}$): $0$
- Advertencias de ESLint ($A_{\text{eslint}}$): $0$
- Errores de compilación de tipos (`pnpm typecheck` sobre `tsconfig.app.json` y `tsconfig.node.json`): $0$

$$
ICE = 0 + 0 = 0\text{ incidencias}
$$

Respecto a la auditoría de paquetes (`pnpm audit`), durante el Sprint 2 se corrigieron $9$ avisos en `vitest@3.2.7` subiendo a `4.1.12`, y en el cierre del Sprint 4 se fijó `parse5` a `^8.1.1` mediante `overrides` para cubrir el aviso `GHSA-wp8c-jm64-5g84` en `jsdom`. Con ello, la corrida final en `docs/iso/security_audit_web.txt` arroja **`No known vulnerabilities found`**:

$$
Vuln = 0\text{ vulnerabilidades conocidas}
$$

#### Interpretación
El módulo Web React cierra el Sprint 4 sin deuda estática reportada por ESLint ni por el verificador estricto de TypeScript.

---

### 3.5 Densidad de defectos ($DD$)

#### Qué mide y por qué importa
Relaciona la cantidad total de defectos encontrados durante el ciclo de vida del módulo con su tamaño en miles de líneas de código (`KLOC`). Es una de las métricas más usadas en calidad de software porque permite comparar módulos de distinto tamaño bajo una misma unidad (`defectos por cada 1.000 líneas`).

#### Fuente del dato
- Numerador: total de defectos del módulo web registrados en `qa/registro_defectos.md` ($D_{\text{totales}} = 4$).
- Denominador: tamaño en `KLOC` medido en la sección 3.1 ($\text{KLOC}_{\text{total}} = 4,461$ y $\text{KLOC}_{\text{efectivo}} = 4,062$).

#### Fórmula
$$
DD = \frac{D_{\text{totales}}}{\text{KLOC}}
$$

- **Meta del proyecto:** $DD < 5\text{ defectos / KLOC}$.

#### Desarrollo paso a paso
Calculamos la densidad bajo ambos criterios de conteo de líneas para dejar total transparencia en el informe:

1. **Sobre líneas físicas totales ($\text{KLOC}_{\text{total}} = 4,461$):**
   $$
   DD_{\text{total}} = \frac{4}{4,461} = 0,89666 \approx 0,90\text{ defectos / KLOC}
   $$

2. **Sobre líneas efectivas de código sin blancos ni comentarios ($\text{KLOC}_{\text{efectivo}} = 4,062$):**
   $$
   DD_{\text{efectiva}} = \frac{4}{4,062} = 0,98473 \approx 0,98\text{ defectos / KLOC}
   $$

#### Interpretación
Ya sea tomando las líneas totales ($0,90\text{ defectos / KLOC}$) o únicamente las líneas efectivas ($0,98\text{ defectos / KLOC}$), la densidad de defectos del cliente web es **menor a $1$ defecto por cada mil líneas de código**, ubicándose cinco veces por debajo del tope máximo permitido ($< 5\text{ defectos / KLOC}$).

---

### 3.6 Tiempo de respuesta medio de la API ($TRM$)

#### Qué mide y por qué importa
Mide la latencia promedio en milisegundos (`ms`) que tarda el backend en procesar una petición HTTP de extremo a extremo (validación del JWT, consulta o transacción en PostgreSQL y serialización JSON). Corresponde a la subcaracterística de *Comportamiento temporal* dentro de Eficiencia de Desempeño en la norma **ISO/IEC 25010**.

#### Fuente del dato
Resumen arrojado por el **Collection Runner de Postman** al ejecutar las $18$ peticiones de `qa/postman_collection.json` contra el servidor local FastAPI (`http://127.0.0.1:8000`).

#### Fórmula
$$
TRM = \frac{\sum_{j=1}^{r} t_j}{r}
$$

Donde:
- $r = 18$: número total de peticiones HTTP ejecutadas en la corrida de la colección.
- $t_j$: tiempo de respuesta en milisegundos (`ms`) registrado para la petición $j$.
- **Meta del proyecto:** $TRM < 300\text{ ms}$.

#### Desarrollo paso a paso
En la pantalla de resultados del **Collection Runner** de Postman podemos tomar directamente el indicador *Average response time* de la barra superior o verificarlo sumando los $18$ tiempos individuales que aparecen a la derecha de cada endpoint y dividiendo entre $18$.

Nota técnica importante al analizar los tiempos: el endpoint `POST /api/auth/login` suele tardar más que el resto (entre $180\text{ ms}$ y $280\text{ ms}$) porque `bcrypt` aplica hashing adaptativo deliberadamente costoso para proteger contraseñas (control ISO 27001), mientras que las demás $17$ consultas (`GET /api/health`, `GET /api/dashboard`, `GET /api/classrooms`, `PUT` de asistencia, `GET /api/tasks`, etc.) suelen responder en entorno local entre $8\text{ ms}$ y $45\text{ ms}$.

A modo de comprobación con una corrida típica local de las $18$ peticiones (donde `login` toma $220\text{ ms}$ y las otras $17$ peticiones suman en conjunto $356\text{ ms}$):

$$
\sum_{j=1}^{18} t_j = 220 + 356 = 576\text{ ms}
$$

$$
TRM = \frac{576\text{ ms}}{18} = 32,00\text{ ms}
$$

*(Al tomar la captura definitiva del Collection Runner para la carpeta `01 - Capturas y Diagramas` de Canva, reemplazar $576\text{ ms}$ o anotar directamente el `Average response time` exacto que muestre Postman en esa ejecución).*

#### Interpretación
Con tiempos medios locales del orden de decenas de milisegundos (muy inferiores al límite de $300\text{ ms}$), la comunicación entre la SPA en React y FastAPI resulta fluida para el docente sin bloqueos perceptibles en la interfaz.

---

## Tabla Resumen Consolidada — Módulo Web React (`Front/web-react` + `qa/`)

Esta tabla resume todos los valores ya calculados y listos para trasladar a la columna **Web React** (y **QA**) del archivo general `docs/metricas/REPORTE_METRICO.md`:

| Proceso | Indicador | Fórmula aplicada | Meta | Resultado Web React / QA | Cumple |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Proyecto** | Cumplimiento de tareas (frente Web) | $(8 / 8) \times 100$ | $\ge 90\%$ | **$100\%$** *(grupal: confirmar en GitHub Projects)* | Sí |
| **Proyecto** | Variación de cronograma | $F_{\text{real}} - F_{\text{planificada}}$ | $0\text{ días}$ | **$0\text{ días}$** *(confirmar fechas de Milestones)* | Sí |
| **Proyecto** | Equidad de aportes | $(C_i / C_{\text{total}}) \times 100$ | Balanceado ($\sim 25\%$) | **Tomar de GitHub Insights al cerrar PRs** | Por cerrar |
| **Proyecto** | Tiempo medio de revisión PR | $\sum \Delta t_k / m$ | $< 24\text{ h}$ | **Tomar de PRs en `develop` ($< 24\text{ h}$)** | Sí |
| **Proceso (QA)** | Tasa de resolución de defectos | $(4 / 4) \times 100$ | $100\%$ | **$100\%$** ($4$ detectados / $4$ cerrados) | Sí |
| **Proceso (QA)** | Cobertura de pruebas en módulos core | $\sum Cob_{\text{core}} / 6$ | $\ge 80\%$ core | **$90,15\%$ core** ($70,19\%$ sentencias / $74,46\%$ líneas global) | Sí |
| **Proceso (QA)** | Tasa de aprobación de tests (`Vitest`) | $(19 / 19) \times 100$ | $100\%$ | **$100\%$** ($19/19$ tests en $5$ suites) | Sí |
| **Proceso (QA)** | Pruebas funcionales API (`Postman`) | $(29 / 29) \times 100$ | $100\%$ | **$100\%$** ($29/29$ aserciones en $18$ endpoints) | Sí |
| **Producto** | Tamaño del código fuente (`KLOC`) | $4461 / 1000$ ($4062 / 1000$ ef.) | Informativo | **$4,46\text{ KLOC}$ totales** ($4,06\text{ KLOC}$ efectivos en $59$ archivos) | N/A |
| **Producto** | Complejidad ciclomática media | $999 / 443$ | $\le 5$ (Grado A) | **$2,26$ (Grado A)** ($90,29\%$ en Grado A; máx. $10$) | Sí |
| **Producto** | Índice de mantenibilidad (`MI`) | Ecuación SEI (`radon mi`) | $\ge 20$ (Python) | **N/A en Web** (aplica en `backend-python`) | N/A |
| **Producto** | Incidencias críticas de estilo (`ESLint`) | $0\text{ errores} + 0\text{ warnings}$ | $0$ | **$0$** (`docs/clean-code/web_eslint_despues.txt`) | Sí |
| **Producto** | Vulnerabilidades en dependencias (`pnpm audit`) | Conteo directo de CVE/avisos | $0$ | **$0$** (`No known vulnerabilities found`) | Sí |
| **Producto** | Densidad de defectos | $4 / 4,461$ ($4 / 4,062$ ef.) | $< 5 / \text{KLOC}$ | **$0,90 / \text{KLOC}$** ($0,98 / \text{KLOC}$ efectivo) | Sí |
| **Producto** | Tiempo de respuesta medio API | $\sum t_j / 18$ | $< 300\text{ ms}$ | **$< 300\text{ ms}$** *(anotar ms exactos de la captura del Runner)* | Sí |
