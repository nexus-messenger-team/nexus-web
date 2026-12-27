import type { Chat, User } from '../types';
import { Avatar } from './Avatar';
import { IconBack, IconSearch, IconStar, IconUsers } from './icons';
import styles from './ChatHeader.module.css';

interface ChatHeaderProps {
  chat: Chat;
  authors: User[];
  detailsOpen: boolean;
  onToggleDetails: () => void;
  onSearch: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  /** Возврат к списку чатов; кнопка видна только на узком экране. */
  onBack: () => void;
}

function subtitle(chat: Chat): string | null {
  if (chat.kind === 'direct') {
    return chat.online ? 'в сети' : null;
  }
  if (!chat.membersCount) return null;
  const count = chat.membersCount;
  const ending = new Intl.PluralRules('ru').select(count);
  const noun = ending === 'one' ? 'участник' : ending === 'few' ? 'участника' : 'участников';
  return `${count} ${noun}`;
}

export function ChatHeader({ chat, authors, isFavorite, onToggleFavorite, onBack, detailsOpen, onToggleDetails, onSearch }: ChatHeaderProps) {
  const sub = [({ channel: 'Канал', group: 'Группа', direct: 'Личный чат' })[chat.kind], subtitle(chat)].filter(Boolean).join(' · ');

  return (
    <header className={styles.header}>
      <button className={styles.back} aria-label="К списку чатов" onClick={onBack}>
        <IconBack />
      </button>
      <Avatar initials={chat.initials} portrait={chat.portrait} color={chat.color} kind={chat.kind} symbol={chat.symbol} online={chat.online} />
      <div className={styles.titles}>
        <h1 className={styles.title}>{chat.title}</h1>
        {sub && <span className={styles.subtitle}>{sub}</span>}
      </div>
      {chat.kind !== 'direct' && authors.length > 1 && (
        <button className={styles.authors} onClick={onToggleDetails} aria-label="Авторы сообщений"
          title={authors.map(user => user.name).join(', ')} aria-expanded={detailsOpen}>
          {authors.slice(0, 4).map(user => <Avatar key={user.id} {...user} online={false} size="sm" />)}
        </button>
      )}
      <div className={styles.actions}>
        <button
          className={styles.action}
          aria-label="Избранное"
          aria-pressed={isFavorite}
          title={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          onClick={onToggleFavorite}
        >
          <IconStar />
        </button>
        <button className={styles.action} aria-label="О разговоре" title="Материалы и авторы" aria-expanded={detailsOpen} onClick={onToggleDetails}>
          <IconUsers />
        </button>
        <button className={styles.action} aria-label="Поиск в чате" title="Поиск в чате" onClick={onSearch}>
          <IconSearch />
        </button>
      </div>
    </header>
  );
}
