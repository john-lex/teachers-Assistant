import styles from '../pages/LoginPage.module.css';

export function AuthHeroPanel() {
  return (
    <section className={styles.heroPanel} aria-label="Presentación de Teacher Assistant">
      <div>
        <span className={styles.heroBadge}>Plataforma Multi-Colegio</span>
        <h1 className={styles.heroTitle}>
          Tu jornada docente en dos o más colegios, en un solo lugar.
        </h1>
        <p className={styles.heroText}>
          Organiza cursos, asistencia, calificaciones con escala por institución y entregas sin
          perder el hilo.
        </p>
        <div className={styles.heroHighlights}>
          <div className={styles.highlightItem}>
            Filtro global multi-colegio con escalas independientes.
          </div>
          <div className={styles.highlightItem}>
            Sesión segura en memoria (ISO 27001), sin tokens en almacenamiento local.
          </div>
        </div>
      </div>
      <p style={{ fontSize: '0.82rem', opacity: 0.78 }}>Teacher Assistant · Web SPA</p>
    </section>
  );
}
