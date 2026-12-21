import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { InstitutionProvider } from './context/InstitutionContext';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { DashboardPage } from './pages/DashboardPage';
import { InstitutionsPage } from './pages/InstitutionsPage';
import { LoginPage } from './pages/LoginPage';

export function App() {
  return (
    <AuthProvider>
      <InstitutionProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/institutions" element={<InstitutionsPage />} />
                <Route
                  path="/courses"
                  element={
                    <ComingSoonPage
                      title="Cursos y Asignaturas"
                      sprint="Paso 2 — Sprint 2"
                      description="Aquí gestionarás tus grupos de primaria y secundaria (ej. 5B, 9A) y materias por colegio."
                    />
                  }
                />
                <Route
                  path="/students"
                  element={
                    <ComingSoonPage
                      title="Mis Estudiantes"
                      sprint="Paso 2 — Sprint 2"
                      description="Búsqueda en vivo, contacto de acudiente y ficha consolidada del estudiante."
                    />
                  }
                />
                <Route
                  path="/attendance"
                  element={
                    <ComingSoonPage
                      title="Control de Asistencia"
                      sprint="Paso 2 — Sprint 2"
                      description="Registro diario por lote (PRESENTE, AUSENTE, TARDE, EXCUSADO) con novedades."
                    />
                  }
                />
                <Route
                  path="/grades"
                  element={
                    <ComingSoonPage
                      title="Planilla de Calificaciones"
                      sprint="Paso 3 — Sprint 3"
                      description="Notas por periodo (1 a 4) validadas contra la escala del colegio activo."
                    />
                  }
                />
                <Route
                  path="/deliverables"
                  element={
                    <ComingSoonPage
                      title="Calendario y Entregas"
                      sprint="Paso 3 — Sprint 3"
                      description="Agenda cronológica de entregas institucionales, clases y reuniones."
                    />
                  }
                />
                <Route
                  path="/materials"
                  element={
                    <ComingSoonPage
                      title="Material de Estudio"
                      sprint="Paso 3 — Sprint 3"
                      description="Biblioteca de recursos por asignatura con validación estricta de enlaces."
                    />
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <ComingSoonPage
                      title="Reportes y Auditoría"
                      sprint="Paso 3 — Sprint 3"
                      description="Exportación de reportes CSV por colegio y consulta del historial audit_logs."
                    />
                  }
                />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </InstitutionProvider>
    </AuthProvider>
  );
}

export default App;
