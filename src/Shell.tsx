import { lazy, Suspense, useEffect, useState } from 'react';
import { logout, type Session } from './api/client';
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
  const [session, setSession] = useState<Session>();
  const [registered, setRegistered] = useState<{ email: string; username: string }>();
  const [expired, setExpired] = useState(false);
  const demo = location.pathname === '/demo';
  const register = location.pathname === '/register';
  const inChat = !!session || demo;

  useEffect(() => {
    document.title = (inChat ? 'Чаты' : register ? 'Регистрация' : 'Вход') + ' · Nexus';
    if (!session && location.pathname === '/chats') history.replaceState(null, '', '/login');
  }, [inChat, register, session]);

  useEffect(() => {
    if (!session) return;
    function expire() {
      history.replaceState(null, '', '/login');
      setExpired(true);
      setSession(undefined);
    }
    const timer = window.setTimeout(expire, session.expiresAt - Date.now());
    return () => window.clearTimeout(timer);
  }, [session]);

  async function signOut() {
    if (!session) return;
    await logout(session.token);
    history.replaceState(null, '', '/login');
    setSession(undefined);
  }

  if (inChat) {
    return <Suspense fallback={<p role="status">Загружаем чаты…</p>}>
      <Messenger {...theme} email={session?.email} onLogout={session ? signOut : undefined} />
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
      setSession(value);
    }}
  />;
}
