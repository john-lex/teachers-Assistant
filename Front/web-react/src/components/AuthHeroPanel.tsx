import {
  GraduationCap,
  School,
  BookOpenCheck,
  CalendarDays,
  ClipboardCheck,
} from "lucide-react";

import styles from "./AuthHeroPanel.module.css";

const features = [
  {
    icon: School,
    title: "Todos tus colegios en un solo lugar",
    description:
      "Organiza tus cursos y consulta la información de cada institución.",
  },
  {
    icon: BookOpenCheck,
    title: "Calificaciones personalizadas",
    description:
      "Gestiona las notas según la escala de evaluación de cada colegio.",
  },
  {
    icon: ClipboardCheck,
    title: "Asistencia simplificada",
    description:
      "Registra y consulta la asistencia de tus estudiantes fácilmente.",
  },
  {
    icon: CalendarDays,
    title: "Tu agenda siempre organizada",
    description:
      "Planifica actividades, entregas y compromisos académicos.",
  },
];

export function AuthHeroPanel() {
  return (
    <section
      className={styles.heroPanel}
      aria-label="Presentación de Teacher Assistant"
    >
      {/* Elementos decorativos */}
      <div className={styles.circleOne} aria-hidden="true" />
      <div className={styles.circleTwo} aria-hidden="true" />

      <div className={styles.heroContent}>
        {/* Identidad de la plataforma */}
        <div className={styles.brand}>
          <div className={styles.logo}>
            <GraduationCap size={34} aria-hidden="true" />
          </div>

          <span className={styles.brandName}>
            Teacher <span>Assistant</span>
          </span>
        </div>

        {/* Presentación */}
        <div className={styles.heroIntroduction}>
          <h1 className={styles.heroTitle}>
            Más tiempo para enseñar.
            <br />
            <span>Menos tiempo organizando.</span>
          </h1>

          <p className={styles.heroText}>
            Simplifica tu jornada docente y gestiona tus colegios,
            estudiantes y actividades académicas desde un mismo lugar.
          </p>
        </div>

        {/* Características principales */}
        <ul className={styles.heroHighlights}>
          {features.map(({ icon: Icon, title, description }) => (
            <li key={title} className={styles.highlightItem}>
              <div className={styles.iconContainer}>
                <Icon size={24} aria-hidden="true" />
              </div>

              <div className={styles.featureContent}>
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ul>

        {/* Mensaje final */}
        <footer className={styles.heroFooter}>
          <span className={styles.footerLine} />

          <p>Diseñado para docentes que inspiran.</p>

          <span className={styles.footerLine} />
        </footer>
      </div>
    </section>
  );
}