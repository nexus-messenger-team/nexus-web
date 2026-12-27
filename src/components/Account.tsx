import { useRef, useState, type ReactNode } from 'react';
import { IconSun, IconMoon } from './icons';
import styles from './Account.module.css';

interface Props {
  name: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  children: ReactNode;
  onLogout?: () => Promise<void>;
}

export function Account({ name, children, onLogout, theme, onToggleTheme }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    if (!onLogout || busy) return;
    setBusy(true);
    setError('');
    try {
      await onLogout();
    } catch {
      setError('Не удалось завершить сеанс на сервере. Попробуйте ещё раз.');
      setBusy(false);
    }
  }

  return <>
    <button className={styles.profile} aria-label={'Профиль · ' + name} title={onLogout ? name : 'Профиль и вход'}
      onClick={() => dialog.current?.showModal()}>{children}<span>Профиль</span></button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="account-title"
      onCancel={event => { if (busy) event.preventDefault(); }} onClose={() => setError('')}>
      <header>Профиль<button disabled={busy} aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button></header>
      <div className={styles.cover}>
        {children}
        <div>
          <h2 id="account-title">{name}</h2>
          <span>{onLogout ? 'На устройстве' : 'Деморежим'}</span>
        </div>
      </div>
      <button className={styles.theme} onClick={onToggleTheme}>
        {theme === 'dark' ? <IconSun /> : <IconMoon />}
        {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
      </button>
      <p>{onLogout ? 'Сессия сохраняется при обновлении страницы до выхода или истечения срока действия.' : 'Войдите или создайте аккаунт в Nexus.'} Чаты хранятся только в этом браузере.</p>
      {error && <p role="alert">{error}</p>}
      {onLogout ?
        <button className={styles.action} disabled={busy} onClick={signOut}>{busy ? 'Завершаем сеанс…' : 'Выйти из аккаунта'}</button> :
        <><a className={styles.action} href="/login">Войти</a><a href="/register">Зарегистрироваться</a></>}
    </dialog>
  </>;
}
