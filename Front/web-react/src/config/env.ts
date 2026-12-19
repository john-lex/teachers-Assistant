interface AppEnv {
  readonly apiUrl: string;
  readonly useMock: boolean;
}

function normalizeApiUrl(rawUrl: string | undefined): string {
  const candidate = (rawUrl ?? 'http://localhost:8000').trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, ''));
    }
  } catch {
    // Fallback to safe local default if VITE_API_URL is malformed
  }
  return 'http://localhost:8000';
}

export const env: AppEnv = {
  apiUrl: normalizeApiUrl(import.meta.env.VITE_API_URL),
  useMock: (import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() !== 'false',
};
