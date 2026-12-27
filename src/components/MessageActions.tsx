import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { excerpt } from '../data/history';
import type { Chat, Message, ReactionKind } from '../types';
import { ReactionIcon, reactionLabels } from './icons';
import styles from './Message.module.css';

export type Action = 'reply' | 'thread' | 'edit' | 'delete' | 'forward';
interface Props {
  own: boolean;
  message: Message;
  chats: Chat[];
  onClose: () => void;
  onAction: (action: Action, destination?: string) => void;
  onReact: (kind: ReactionKind) => void;
}

export function MessageActions({ own, message, chats, onClose, onAction, onReact }: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState<'menu' | 'forward' | 'delete'>('menu');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const dialog = modal.current!; dialog.showModal();
    return () => dialog.close();
  }, []);
  useLayoutEffect(() => {
    const dialog = modal.current!;
    const anchor = document.getElementById(`message-${message.id}`)?.querySelector('[data-actions]');
    function align() {
      if (!anchor || window.innerWidth < 768) {
        dialog.style.removeProperty('left'); dialog.style.removeProperty('top'); return;
      }
      const edge = 10;
      const rect = anchor.getBoundingClientRect();
      dialog.style.left = Math.max(edge, Math.min(rect.right - dialog.offsetWidth, window.innerWidth - dialog.offsetWidth - edge)) + 'px';
      dialog.style.top = Math.max(edge, Math.min(rect.bottom + 4, window.innerHeight - dialog.offsetHeight - edge)) + 'px';
    }
    const observer = new ResizeObserver(align);
    observer.observe(dialog); window.addEventListener('resize', align); align();
    return () => { observer.disconnect(); window.removeEventListener('resize', align); };
  }, [message.id]);
  return <dialog ref={modal} className={styles.actions} aria-label="Действия с сообщением"
    onCancel={onClose} onClick={e => { if (e.target === modal.current) onClose(); }}>
    <div>
      <header><strong>{page === 'forward' ? 'Переслать в чат' : page === 'delete' ? 'Удалить сообщение?' : 'Сообщение'}</strong>
        <button aria-label="Закрыть меню" onClick={onClose}>×</button></header>
      <p>{excerpt(message)}</p>
      {page === 'menu' && <>
        <div className={styles.picker} aria-label="Реакции">
          {(Object.keys(reactionLabels) as ReactionKind[]).map(kind => <button key={kind} aria-label={reactionLabels[kind]}
            title={reactionLabels[kind]} aria-pressed={!!message.reactions.find(r => r.kind === kind)?.mine} onClick={() => onReact(kind)}>
            <ReactionIcon kind={kind} size={22}/></button>)}
        </div>
        <button onClick={() => onAction('reply')}>Ответить</button>
        {!message.threadId && <button onClick={() => onAction('thread')}>Обсудить</button>}
        <button onClick={() => setPage('forward')}>Переслать…</button>
        {own && message.text && <button onClick={() => onAction('edit')}>Изменить</button>}
        {own && <button className={styles.destructive} onClick={() => setPage('delete')}>Удалить…</button>}
      </>}
      {page === 'forward' && <>
        <input type="search" autoFocus value={query} placeholder="Найти чат" aria-label="Найти чат для пересылки" onChange={e => setQuery(e.target.value)} />
        {chats.filter(chat => chat.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).map(chat =>
          <button key={chat.id} onClick={() => onAction('forward', chat.id)}>{chat.title}</button>)}
      </>}
      {page === 'delete' && <><button className={styles.destructive} onClick={() => onAction('delete')}>Удалить сообщение</button>
        <button onClick={onClose}>Отмена</button></>}
    </div>
  </dialog>;
}
