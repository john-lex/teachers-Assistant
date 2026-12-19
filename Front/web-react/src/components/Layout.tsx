import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { env } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useClassrooms } from '../context/ClassroomContext';
import {
  BookIcon,
  CalendarIcon,
  CheckSquareIcon,
  DashboardIcon,
  LogoutIcon,
  MenuIcon,
} from './Icons';
import styles from './Layout.module.css';
import { SidebarNav } from './SidebarNav';

export function Layout() {
  const { teacher, logout } = useAuth();
  const { classrooms, activeClassroomId, setActiveClassroomId } = useClassrooms();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className={styles.shell}>
      {drawerOpen ? (
        <div className={styles.backdrop} onClick={() => setDrawerOpen(false)} aria-hidden="true" />
      ) : null}

      <SidebarNav
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        teacherName={teacher?.name ?? 'Docente'}
        teacherEmail={teacher?.email ?? ''}
      />

      <div className={styles.mainColumn}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={`btn btn-ghost ${styles.menuBtn}`}
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú de navegación"
            >
              <MenuIcon />
            </button>

            <div className={styles.filterGroup}>
              <label htmlFor="active-classroom-select" className={styles.filterLabel}>
                Clase activa:
              </label>
              <select
                id="active-classroom-select"
                aria-label="Seleccionar clase activa"
                className={styles.filterSelect}
                value={activeClassroomId !== null ? String(activeClassroomId) : ''}
                onChange={(e) => setActiveClassroomId(e.target.value ? Number(e.target.value) : null)}
                disabled={classrooms.length === 0}
              >
                {classrooms.length === 0 ? (
                  <option value="">Sin clases activas</option>
                ) : (
                  classrooms.map((item) => (
                    <option key={item.id} value={String(item.id)}>
                      {item.name} ({item.grade})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <span className={`badge ${styles.mockPill}`}>
              {env.useMock ? 'Modo Mock' : 'API FastAPI'}
            </span>
            <button type="button" className="btn btn-ghost" onClick={logout} aria-label="Cerrar sesión">
              <LogoutIcon />
              <span className={styles.logoutText}>Salir</span>
            </button>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>

        <nav className={styles.bottomNav} aria-label="Accesos rápidos móvil">
          <NavLink to="/dashboard" className={({ isActive }) => `${styles.bottomNavLink} ${isActive ? styles.bottomNavLinkActive : ''}`}>
            <DashboardIcon />
            <span>Inicio</span>
          </NavLink>
          <NavLink to="/classrooms" className={({ isActive }) => `${styles.bottomNavLink} ${isActive ? styles.bottomNavLinkActive : ''}`}>
            <BookIcon />
            <span>Clases</span>
          </NavLink>
          <NavLink to="/attendance" className={({ isActive }) => `${styles.bottomNavLink} ${isActive ? styles.bottomNavLinkActive : ''}`}>
            <CheckSquareIcon />
            <span>Asistencia</span>
          </NavLink>
          <NavLink to="/tasks" className={({ isActive }) => `${styles.bottomNavLink} ${isActive ? styles.bottomNavLinkActive : ''}`}>
            <CalendarIcon />
            <span>Tareas</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
}
