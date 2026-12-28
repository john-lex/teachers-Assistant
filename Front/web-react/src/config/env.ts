interface AppEnv {
  readonly apiUrl: string;
  readonly useMock: boolean;
}

function normalizeApiUrl(rawUrl: string | undefined): string {
  const candidate = (rawUrl ?? 'http://127.0.0.1:8000').trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, ''));
    }
  } catch {
    // Fallback to safe local default if VITE_API_URL is malformed
  }
  return 'http://127.0.0.1:8000';
}

export const env: AppEnv = {
  apiUrl: normalizeApiUrl(import.meta.env.VITE_API_URL),
  useMock: (import.meta.env.VITE_USE_MOCK ?? 'false').toLowerCase() === 'true',
};
