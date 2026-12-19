import { Link } from 'react-router-dom';

interface ComingSoonPageProps {
  title: string;
  sprint: string;
  description: string;
}

export function ComingSoonPage({ title, sprint, description }: ComingSoonPageProps) {
  return (
    <section className="card fade-up" style={{ padding: '2rem', maxWidth: '640px' }}>
      <span
        className="badge"
        style={{ backgroundColor: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}
      >
        Planificado para {sprint}
      </span>
      <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '0.75rem' }}>{title}</h1>
      <p className="field-hint" style={{ fontSize: '0.96rem', marginTop: '0.5rem' }}>
        {description}
      </p>
      <div style={{ marginTop: '1.25rem' }}>
        <Link to="/dashboard" className="btn btn-primary">
          Volver al Dashboard
        </Link>
      </div>
    </section>
  );
}
