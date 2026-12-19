import { useCallback, useEffect, useState } from 'react';
import { env } from '../config/env';
import { healthService } from '../services/health.service';

type ConnectionState = 'checking' | 'up' | 'down';

export function BackendStatusBadge() {
  const [state, setState] = useState<ConnectionState>('checking');

  const verify = useCallback(async (signal?: AbortSignal) => {
    setState('checking');
    try {
      const res = await healthService.checkHealth(signal);
      setState(res.status === 'UP' ? 'up' : 'down');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setState('down');
    }
  }, []);

  useEffect(() => {
    if (env.useMock) return;
    const controller = new AbortController();
    void verify(controller.signal);
    return () => controller.abort();
  }, [verify]);

  if (env.useMock) {
    return (
      <span className="badge" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
        Modo Mock
      </span>
    );
  }

  // if (state === 'checking') {
  //   return (
  //     <span className="badge" style={{ background: 'var(--color-surface-subtle)', color: 'var(--color-text-muted)' }}>
  //       Conectando API...
  //     </span>
  //   );
  // }

  // if (state === 'up') {
  //   return (
  //     <span className="badge" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success-fg)' }}>
  //       API conectada
  //     </span>
  //   );
  // }

  // return (
  //   <button
  //     type="button"
  //     className="badge"
  //     onClick={() => void verify()}
  //     style={{
  //       background: 'var(--color-danger-bg)',
  //       color: 'var(--color-danger-fg)',
  //       border: '1px solid #FECACA',
  //       cursor: 'pointer',
  //     }}
  //   >
  //     API sin conexión (reintentar)
  //   </button>
  // );
}
