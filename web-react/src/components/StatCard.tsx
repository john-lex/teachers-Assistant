import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  helper: string;
  icon: ReactNode;
  accentColor?: string;
}

export function StatCard({
  label,
  value,
  helper,
  icon,
  accentColor = 'var(--color-primary)',
}: StatCardProps) {
  return (
    <article
      className="card fade-up"
      style={{
        padding: '1.15rem 1.2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
          {label}
        </span>
        <span
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--color-primary-soft)',
            color: accentColor,
          }}
        >
          {icon}
        </span>
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.85rem',
          fontWeight: 800,
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      <div className="field-hint">{helper}</div>
    </article>
  );
}
