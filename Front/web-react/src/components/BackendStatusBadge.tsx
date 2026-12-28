import { env } from '../config/env';

export function BackendStatusBadge() {
  if (!env.useMock) {
    return null;
  }

  return (
    <span className="badge" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
      Modo Mock
    </span>
  );
}
