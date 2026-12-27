import type { Session } from './client';

const sessionKey = 'nexus.session';

export function readSession(): Session | undefined {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null');
    if (saved && typeof saved === 'object' && 'token' in saved && 'expiresAt' in saved &&
      typeof saved.token === 'string' && saved.token !== '' &&
      typeof saved.expiresAt === 'number' && Number.isFinite(saved.expiresAt) && saved.expiresAt > Date.now()) {
      return { token: saved.token, expiresAt: saved.expiresAt };
    }
    sessionStorage.removeItem(sessionKey);
  } catch {
    clearSession();
  }
}

export function saveSession(session: Session) {
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({
      token: session.token,
      expiresAt: session.expiresAt,
    }));
  } catch {
    // При запрете хранилища сеанс остаётся доступен до обновления страницы.
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(sessionKey);
  } catch {
    // Хранилище недоступно.
  }
}
