import { env } from '../config/env';

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  skipAuth?: boolean;
  signal?: AbortSignal;
  accept?: string;
}

interface ValidationErrorItem {
  loc?: unknown;
  msg?: unknown;
}

// ISO 27001: JWT stored strictly in memory, never in localStorage or sessionStorage
let inMemoryToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function buildHeaders(skipAuth: boolean, accept?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (accept) {
    headers.Accept = accept;
  }
  if (!skipAuth && inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return headers;
}

function formatSingleValidationError(item: ValidationErrorItem): string {
  const msg = typeof item.msg === 'string' ? item.msg : '';
  if (!msg) return '';
  if (Array.isArray(item.loc) && item.loc.length > 0) {
    const field = String(item.loc[item.loc.length - 1]);
    return `${field}: ${msg}`;
  }
  return msg;
}

function formatValidationDetail(items: ValidationErrorItem[]): string {
  const messages = items.map(formatSingleValidationError).filter(Boolean);
  return messages.length > 0
    ? `Datos inválidos: ${messages.join(' · ')}`
    : 'Revisa los campos ingresados.';
}

async function parseErrorResponse(response: Response): Promise<{ detail: string; code?: string }> {
  try {
    const data = (await response.json()) as { detail?: unknown; code?: unknown };
    const code = typeof data.code === 'string' ? data.code : undefined;
    if (typeof data.detail === 'string') {
      return { detail: data.detail, code };
    }
    if (Array.isArray(data.detail)) {
      return { detail: formatValidationDetail(data.detail as ValidationErrorItem[]), code };
    }
    return { detail: `Error HTTP ${response.status}`, code };
  } catch {
    return { detail: `Error de comunicación con el servidor (${response.status}).` };
  }
}

async function performFetch(url: string, options: ApiRequestOptions): Promise<Response> {
  const { method = 'GET', body, skipAuth = false, signal, accept } = options;
  try {
    return await fetch(url, {
      method,
      headers: buildHeaders(skipAuth, accept),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica tu conexión o que el backend esté activo.',
      0,
      'ERR_NETWORK',
    );
  }
}

async function requestOrThrow(path: string, options: ApiRequestOptions = {}): Promise<Response> {
  const response = await performFetch(`${env.apiUrl}${path}`, options);

  if (!response.ok) {
    const { detail, code } = await parseErrorResponse(response);
    if (response.status === 401 && !options.skipAuth) {
      setAccessToken(null);
      unauthorizedHandler?.();
    }
    throw new ApiError(detail, response.status, code);
  }

  return response;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const response = await requestOrThrow(path, options);

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function apiRequestText(path: string, options: ApiRequestOptions = {}): Promise<string> {
  const response = await requestOrThrow(path, {
    accept: 'text/csv, text/plain',
    ...options,
  });
  return response.text();
}
