import { useEffect, type ReactNode } from 'react';
import styles from './SidePanel.module.css';

interface Props {
  title: string;
  subtitle?: string;
  count?: number;
  icon: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  onClose: () => void;
}

export function SidePanel({ title, subtitle, icon, action, count, children, onClose }: Props) {
  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]') &&
          !(event.target instanceof HTMLInputElement && event.target.value)) onClose();
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [onClose]);

  return <aside aria-label={title} className={styles.panel}>
    <header className={styles.heading}>
      <span className={styles.icon}>{icon}</span>
      <div><h2>{title}{count !== undefined && <span>{count}</span>}</h2>
        {subtitle && <small>{subtitle}</small>}
      </div>
      {action}
      <button onClick={onClose} aria-label={'Закрыть: ' + title} title="Закрыть (Esc)">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </header>
    {children}
  </aside>;
}
