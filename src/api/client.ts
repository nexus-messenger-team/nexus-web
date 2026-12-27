
/** Тело ошибки в едином формате бэкенда: {"error":{"code":"...","message":"..."}} */
interface ErrorPayload {
  error?: { code?: string; message?: string };
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { Accept: 'application/json', ...init?.headers },
  });

  if (!response.ok) {
    let payload: ErrorPayload = {};
    try {
      payload = (await response.json()) as ErrorPayload;
    } catch {
      // Тело не JSON: оставляем значения по умолчанию ниже.
    }
    throw new ApiError(
      response.status,
      payload.error?.code ?? 'unknown',
      payload.error?.message ?? `HTTP ${response.status}`,
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export interface Registration {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export async function register(data: Registration) {
  const result = await request<{ id: string; username: string }>('/api/v1/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!result?.id || !result.username) throw new Error('Invalid registration response');
  return result;
}

interface Credentials {
  email: string;
  password: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_at: string;
}

export async function login(credentials: Credentials) {
  const result = await request<LoginResponse>('/api/v1/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  const expiresAt = Date.parse(result?.expires_at);
  if (!result?.access_token || result.token_type !== 'Bearer' || !(expiresAt > Date.now())) {
    throw new Error('Invalid login response');
  }
  return { token: result.access_token, expiresAt };
}

export type Session = Awaited<ReturnType<typeof login>>;

export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
}

export async function getProfile(token: string, signal?: AbortSignal): Promise<Profile> {
  const timeout = AbortSignal.timeout(15000);
  const profile = await request<Profile>('/api/v1/me', {
    headers: { Authorization: 'Bearer ' + token },
    redirect: 'error',
    cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!profile || ![profile.id, profile.first_name, profile.last_name, profile.email, profile.username]
    .every(value => typeof value === 'string' && value.trim() !== '')) {
    throw new Error('Invalid profile response');
  }
  return profile;
}

export async function logout(token: string) {
  try {
    await request<void>('/api/v1/logout', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error;
  }
}
