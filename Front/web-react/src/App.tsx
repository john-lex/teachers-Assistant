import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ClassroomProvider } from './context/ClassroomContext';
import { AttendancePage } from './pages/AttendancePage';
import { ClassroomsPage } from './pages/ClassroomsPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { ReportsPage } from './pages/ReportsPage';
import { StudentsPage } from './pages/StudentsPage';
import { TasksPage } from './pages/TasksPage';

export function App() {
  return (
    <AuthProvider>
      <ClassroomProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/classrooms" element={<ClassroomsPage />} />
                <Route path="/students" element={<StudentsPage />} />
                <Route path="/attendance" element={<AttendancePage />} />
                <Route path="/materials" element={<MaterialsPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/reports" element={<ReportsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ClassroomProvider>
    </AuthProvider>
  );
}

export default App;
