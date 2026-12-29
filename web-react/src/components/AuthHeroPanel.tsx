import styles from '../pages/LoginPage.module.css';

export function AuthHeroPanel() {
  return (
    <section className={styles.heroPanel} aria-label="Presentación de Teacher Assistant">
      <div>
        <span className={styles.heroBadge}>Plataforma Docente</span>
        <h1 className={styles.heroTitle}>
          Tus clases, estudiantes, asistencia y material en un solo lugar.
        </h1>
        <p className={styles.heroText}>
          Centraliza la gestión diaria de tus salones, toma lista en segundos y genera borradores
          pedagógicos con apoyo de IA.
        </p>
        <div className={styles.heroHighlights}>
          <div className={styles.highlightItem}>
            Contrato acoplado 100 % a la API REST FastAPI (`/api`).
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
