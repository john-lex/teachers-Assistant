import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  apiRequest,
  getAccessToken,
  setAccessToken,
  setUnauthorizedHandler,
} from '../src/services/apiClient';

describe('apiClient', () => {
  afterEach(() => {
    setAccessToken(null);
    setUnauthorizedHandler(null);
    vi.restoreAllMocks();
  });

  it('inyecta el Bearer token en memoria cuando la ruta es protegida', async () => {
    setAccessToken('jwt-en-memoria');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'UP' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const data = await apiRequest<{ status: string }>('/api/health');
    expect(data.status).toBe('UP');
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer jwt-en-memoria');
  });

  it('limpia el token en memoria e invoca el manejador al recibir 401', async () => {
    setAccessToken('token-expirado');
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: 'Credenciales inválidas o vencidas' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    await expect(apiRequest('/api/dashboard')).rejects.toThrow('Credenciales inválidas o vencidas');
    expect(getAccessToken()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('formatea errores 422 en arreglo devueltos por FastAPI', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            detail: [{ loc: ['body', 'email'], msg: 'value is not a valid email address', type: 'value_error' }],
          }),
          { status: 422, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(apiRequest('/api/students', { method: 'POST', body: {} })).rejects.toThrow(
      'Datos inválidos: email: value is not a valid email address',
    );
  });

  it('lanza ApiError con status 0 ante fallo de red', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiRequest('/api/dashboard')).rejects.toBeInstanceOf(ApiError);
  });
});
