import { useState, type FormEvent } from 'react';
import { ApiError, login, register, type Session } from '../api/client';
import campus from '../assets/campus.jpg';
import { brand } from '../config/brand';
import { IconArrow, IconAtom, IconEye, IconLock, IconMail, IconMoon, IconSun } from './icons';
import { LogoMark } from './Logo';
import styles from './AuthPage.module.css';

interface AuthProps {
  registerMode: boolean;
  registered?: { email: string; username: string };
  expired: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onRegistered: (account: { email: string; username: string }) => void;
  onLogin: (session: Session) => void;
}

const errors: Record<string, string> = {
  unauthenticated: 'Неверная почта или пароль. Попробуйте ещё раз.',
  email_taken: 'Такая почта уже зарегистрирована. Войдите в свой аккаунт.',
  username_taken: 'Не удалось подобрать свободное имя пользователя. Обратитесь в поддержку.',
  invalid_request: 'Проверьте данные в форме и попробуйте ещё раз.',
};

export function AuthPage({ registerMode, registered, expired, theme, onToggleTheme, onRegistered, onLogin }: AuthProps) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const themeLabel = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (key: string) => String(fields.get(key) ?? '');
    const email = value('email').trim();
    const password = value('password');
    const first_name = value('first_name').trim();
    const last_name = value('last_name').trim();
    if (registerMode) {
      for (const [field, name] of [['first_name', first_name], ['last_name', last_name]]) {
        if (!/^\p{L}+$/u.test(name)) {
          form.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();
          return setError('Используйте только буквы в имени и фамилии.');
        }
      }
      if (new TextEncoder().encode(password).length > 72) {
        form.querySelector<HTMLInputElement>('[name=password]')?.focus();
        return setError('Сократите пароль до 72 байт. Это 72 латинские буквы или 36 русских.');
      }
    }

    setError('');
    setBusy(true);
    try {
      if (registerMode) {
        const { username } = await register({ first_name, last_name, email, password });
        onRegistered({ username, email });
      } else {
        onLogin(await login({ email, password }));
      }
    } catch (reason) {
      if (reason instanceof ApiError) {
        setError(errors[reason.code] ?? 'Сервис временно недоступен. Попробуйте позже.');
      } else {
        setError('Нет ответа от сервера. Проверьте подключение и повторите попытку.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page} data-register={registerMode}>
      <section className={styles.panel} aria-labelledby="auth-title">
        <header className={styles.bar}>
          <div className={styles.brand}><LogoMark size={39} />{brand.name}</div>
          <button type="button" className={styles.theme} onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel}>
            {theme === 'dark' ? <IconSun size={21} /> : <IconMoon size={21} />}
          </button>
        </header>
        <div className={styles.content}>
          <h1 id="auth-title">{registerMode ? 'Создать аккаунт' : 'С возвращением!'}</h1>
          <p className={styles.subtitle}>{registerMode ? 'Присоединяйтесь к сообществу Nexus' : 'Войдите в свой аккаунт Nexus'}</p>
          {registered && <p className={styles.success} role="status">Аккаунт @{registered.username} создан. Введите пароль для входа.</p>}
          {expired && <p className={styles.expired} role="status">Сессия истекла. Войдите снова.</p>}
          <form onSubmit={submit} onInput={() => setError('')} aria-busy={busy}>
            {registerMode && <div className={styles.names}>
              <label>Имя
                <input name="first_name" autoComplete="given-name" placeholder="Илья" required readOnly={busy} />
              </label>
              <label>Фамилия
                <input name="last_name" autoComplete="family-name" placeholder="Иванов" required readOnly={busy} />
              </label>
            </div>}
            <div>
              <label htmlFor="email">Электронная почта</label>
              <div className={styles.control}>
                <IconMail />
                <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="username"
                  defaultValue={registered?.email} required readOnly={busy} autoCapitalize="none" spellCheck={false} />
              </div>
            </div>
            <div>
              <label htmlFor="password">Пароль</label>
              <div className={styles.control}>
                <IconLock />
                <input name="password" id="password" type={visible ? 'text' : 'password'}
                  placeholder={registerMode ? 'Придумайте пароль' : 'Введите пароль'}
                  autoComplete={registerMode ? 'new-password' : 'current-password'}
                  autoFocus={!!registered} required readOnly={busy} />
                <button type="button" onClick={() => setVisible(!visible)}
                  aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}>
                  <IconEye hidden={visible} size={21} />
                </button>
              </div>
            </div>
            {error && <div className={styles.error} role="alert">{error}</div>}
            <button type="submit" className={styles.submit} disabled={busy}>
              {busy ? (registerMode ? 'Создаём аккаунт…' : 'Входим…') : (registerMode ? 'Зарегистрироваться' : 'Войти')}
              {!busy && <IconArrow size={20} />}
            </button>
          </form>
          <p className={styles.switch}>
            {registerMode ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}{' '}
            <a href={registerMode ? '/login' : '/register'}>{registerMode ? 'Войти' : 'Зарегистрироваться'}</a>
          </p>
        </div>
        <footer className={styles.bar}>
          {brand.partner && <span className={styles.partner}><IconAtom size={24} />{brand.partner.label}</span>}
          <a className={styles.demo} href="/demo">Открыть демо <IconArrow size={17} /></a>
        </footer>
      </section>
      <aside className={styles.poster}>
        <img src={campus} alt="" fetchPriority="high" />
        <div>
          <h2>Весь кампус на связи</h2>
          <p>Личные чаты, учебные группы и каналы в одном месте</p>
        </div>
      </aside>
    </main>
  );
}
