import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { env } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useInstitutions } from '../context/InstitutionContext';
import { BookIcon, DashboardIcon, LogoutIcon, MenuIcon, SchoolIcon } from './Icons';
import styles from './Layout.module.css';
import { SidebarNav } from './SidebarNav';

const SHIFT_LABEL: Record<string, string> = {
  MANANA: 'Mañana',
  TARDE: 'Tarde',
  UNICA: 'Única',
};

export function Layout() {
  const { user, logout } = useAuth();
  const { institutions, selectedInstitutionId, setSelectedInstitutionId } = useInstitutions();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleFilterChange = (rawValue: string) => {
    setSelectedInstitutionId(rawValue === 'ALL' ? 'ALL' : Number(rawValue));
  };

  return (
    <div className={styles.shell}>
      {drawerOpen ? (
        <div
          className={styles.backdrop}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <SidebarNav
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        teacherName={user?.full_name ?? 'Docente'}
        teacherEmail={user?.email ?? ''}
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
              <label htmlFor="global-institution-filter" className={styles.filterLabel}>
                Colegio activo:
              </label>
              <select
                id="global-institution-filter"
                aria-label="Filtrar por colegio"
                className={styles.filterSelect}
                value={String(selectedInstitutionId)}
                onChange={(e) => handleFilterChange(e.target.value)}
              >
                <option value="ALL">Todos los colegios ({institutions.length})</option>
                {institutions.map((inst) => (
                  <option key={inst.id} value={String(inst.id)}>
                    {inst.name} — {SHIFT_LABEL[inst.shift] ?? inst.shift}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.topbarRight}>
            {env.useMock ? (
              <span className={`badge ${styles.mockPill}`} title="Datos locales simulados">
                Modo Mock
              </span>
            ) : null}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => void logout()}
              aria-label="Cerrar sesión"
            >
              <LogoutIcon />
              <span className={styles.logoutText}>Salir</span>
            </button>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>

        <nav className={styles.bottomNav} aria-label="Accesos rápidos móvil">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `${styles.bottomNavLink} ${isActive ? styles.bottomNavLinkActive : ''}`
            }
          >
            <DashboardIcon />
            <span>Inicio</span>
          </NavLink>
          <NavLink
            to="/institutions"
            className={({ isActive }) =>
              `${styles.bottomNavLink} ${isActive ? styles.bottomNavLinkActive : ''}`
            }
          >
            <SchoolIcon />
            <span>Colegios</span>
          </NavLink>
          <NavLink
            to="/courses"
            className={({ isActive }) =>
              `${styles.bottomNavLink} ${isActive ? styles.bottomNavLinkActive : ''}`
            }
          >
            <BookIcon />
            <span>Cursos</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
}
