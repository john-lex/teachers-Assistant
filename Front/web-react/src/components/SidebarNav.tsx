import { NavLink } from 'react-router-dom';
import type { ComponentType } from 'react';
import {
  BookIcon,
  CalendarIcon,
  CheckSquareIcon,
  CloseIcon,
  DashboardIcon,
  FileBarChartIcon,
  FolderIcon,
  UsersIcon,
} from './Icons';
import styles from './Layout.module.css';

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { to: '/classrooms', label: 'Mis Clases', icon: BookIcon },
  { to: '/students', label: 'Estudiantes', icon: UsersIcon },
  { to: '/attendance', label: 'Asistencia', icon: CheckSquareIcon },
  { to: '/materials', label: 'Material e IA', icon: FolderIcon },
  { to: '/tasks', label: 'Tareas', icon: CalendarIcon },
  { to: '/reports', label: 'Reportes', icon: FileBarChartIcon },
];

interface SidebarNavProps {
  open: boolean;
  onClose: () => void;
  teacherName: string;
  teacherEmail: string;
}

export function SidebarNav({ open, onClose, teacherName, teacherEmail }: SidebarNavProps) {
  return (
    <aside
      className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}
      aria-label="Navegación principal"
    >
      <div>
        <div className={styles.brandRow}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              TA
            </span>
            <div>
              <div className={styles.brandTitle}>Teacher Assistant</div>
              <div className={styles.brandSub}>Gestión Docente</div>
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-ghost ${styles.closeMobileBtn}`}
            onClick={onClose}
            aria-label="Cerrar menú lateral"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                }
              >
                <span className={styles.navLinkContent}>
                  <Icon />
                  <span>{item.label}</span>
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className={styles.sidebarFooter}>
        <div className={styles.teacherCard}>
          <div className={styles.teacherName}>{teacherName}</div>
          <div className={styles.teacherEmail}>{teacherEmail}</div>
        </div>
      </div>
    </aside>
  );
}
