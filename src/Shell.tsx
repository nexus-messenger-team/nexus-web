import { lazy, Suspense, useEffect, useState } from 'react';
import { ApiError, getProfile, logout, type Profile, type Session } from './api/client';
import { clearSession, readSession, saveSession } from './api/session';
import { AuthPage } from './components/AuthPage';

const Messenger = lazy(() => import('./App').then(module => ({ default: module.App })));

type Theme = 'light' | 'dark';

function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem('nexus.theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Без доступа к хранилищу используем системную тему.
  }
  return null;
}

function useTheme() {
  const [chosen, setChosen] = useState(savedTheme);
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const theme = chosen ?? (systemDark ? 'dark' : 'light');
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (chosen) {
      try { localStorage.setItem('nexus.theme', chosen); } catch { /* Тема доступна в этой вкладке. */ }
    }
  }, [theme, chosen]);
  return { theme, onToggleTheme: () => setChosen(theme === 'dark' ? 'light' : 'dark') };
}

export function Shell() {
  const theme = useTheme();
  const [session, setSession] = useState<Session | undefined>(readSession);
  const [profile, setProfile] = useState<Profile>();
  const [profileError, setProfileError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [registered, setRegistered] = useState<{ email: string; username: string }>();
  const [expired, setExpired] = useState(false);
  const demo = location.pathname === '/demo';
  const register = location.pathname === '/register';
  const inChat = !!profile || demo;

  useEffect(() => {
    document.title = (inChat ? 'Чаты' : register ? 'Регистрация' : 'Вход') + ' · Nexus';
    if (!session && location.pathname === '/chats') history.replaceState(null, '', '/login');
  }, [inChat, register, session]);

  useEffect(() => {
    if (!session || demo) return;
    const controller = new AbortController();
    getProfile(session.token, controller.signal).then(value => {
      if (controller.signal.aborted) return;
      history.replaceState(null, '', '/chats');
      setProfile(value);
    }).catch(error => {
      if (controller.signal.aborted) return;
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
        history.replaceState(null, '', '/login');
        setProfile(undefined);
        setSession(undefined);
        setExpired(true);
      } else {
        setProfileError(true);
      }
    });
    return () => controller.abort();
  }, [session, demo, retry]);

  useEffect(() => {
    if (!session) return;
    function expire() {
      clearSession();
      if (!demo) history.replaceState(null, '', '/login');
      setExpired(true);
      setProfile(undefined);
      setSession(undefined);
    }
    const timer = window.setTimeout(expire, session.expiresAt - Date.now());
    return () => window.clearTimeout(timer);
  }, [session, demo]);

  async function signOut() {
    if (!session) return;
    await logout(session.token);
    clearSession();
    history.replaceState(null, '', '/login');
    setProfile(undefined);
    setSession(undefined);
  }

  if (session && !profile && !demo) {
    if (profileError) {
      return <main>
        <p role="alert">Не удалось загрузить профиль. Проверьте подключение к серверу.</p>
        <button type="button" onClick={() => {
          setProfileError(false);
          setRetry(value => value + 1);
        }}>Повторить</button>
      </main>;
    }
    return <p role="status">Проверяем сессию…</p>;
  }

  if (inChat) {
    return <Suspense fallback={<p role="status">Загружаем чаты…</p>}>
      <Messenger key={demo ? 'demo' : profile?.id} {...theme} profile={demo ? undefined : profile}
        onLogout={!demo && session ? signOut : undefined} />
    </Suspense>;
  }
  return <AuthPage key={register ? 'register' : 'login'} {...theme} registerMode={register}
    registered={registered} expired={expired}
    onRegistered={account => {
      history.replaceState(null, '', '/login');
      setRegistered(account);
    }}
    onLogin={value => {
      history.replaceState(null, '', '/chats');
      setRegistered(undefined);
      setExpired(false);
      setProfileError(false);
      setProfile(undefined);
      saveSession(value);
      setSession(value);
    }}
  />;
}
