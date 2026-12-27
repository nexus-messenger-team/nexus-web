import { Fragment, useEffect, useRef } from 'react';
import type { Message as MessageData, ReactionKind, User } from '../types';
import { Message } from './Message';
import styles from './MessageList.module.css';

interface MessageListProps {
  activeThread?: string;
  messages: MessageData[];
  all: MessageData[];
  users: User[];
  onActions: (message: MessageData) => void;
  onThread: (id: string) => void;
  onLocate: (id: string) => void;
  query: string;
  onToggleReaction: (messageId: string, kind: ReactionKind) => void;
}

/** Запасной автор на случай сообщения от пользователя, которого нет в списке. */
const unknownUser: User = { id: 'unknown', name: 'Неизвестный', initials: '?', color: '#5B6475' };

export function MessageList({ activeThread, messages, all, users, query, onActions, onThread, onLocate, onToggleReaction }: MessageListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const byId = new Map(users.map((user) => [user.id, user]));

  const index = new Map(all.map(m => [m.id, m]));
  const threads = new Map<string, MessageData[]>();
  for (const message of all) {
    if (message.threadId && !message.deleted) {
      const replies = threads.get(message.threadId) ?? [];
      replies.push(message); threads.set(message.threadId, replies);
    }
  }
  const today = new Date().toLocaleDateString('ru');
  function day(message: MessageData) {
    if (!message.created) return 'Начало переписки';
    const date = new Date(message.created).toLocaleDateString('ru');
    return date === today ? 'Сегодня' : date;
  }
  // Новое сообщение или смена чата: прокручиваем ленту в конец.
  const lastId = messages.at(-1)?.id;
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lastId]);

  const needle = query.toLocaleLowerCase('ru');
  const visible = !needle ? messages : messages.filter((message) => [
    message.text, message.attachment?.name, byId.get(message.authorId)?.name,
    ...(message.bullets ?? []).map((bullet) => [bullet.text, bullet.mention].join(' ')),
    message.voice && 'Голосовое сообщение',
  ].filter(Boolean).join(' ').toLocaleLowerCase('ru').includes(needle));

  if (visible.length === 0) {
    return (
      <div className={styles.list}>
        <p className={styles.empty}>{query ? 'Сообщений не найдено' : 'Здесь пока нет сообщений. Напишите первое.'}</p>
      </div>
    );
  }

  return (
    <div ref={listRef} className={styles.list}>
      {visible.map((message, i) => <Fragment key={message.id}>
        {(!i || day(visible[i - 1]) !== day(message)) && <div className={styles.day}>{day(message)}</div>}
        <Message
          selected={activeThread === message.id}
          message={message}
          author={byId.get(message.authorId) ?? unknownUser}
          replyCount={threads.get(message.id)?.length ?? 0}
          quoted={index.get(message.replyTo ?? '')}
          quoteAuthor={byId.get(index.get(message.replyTo ?? '')?.authorId ?? '')?.name}
          forwardAuthor={byId.get(message.forwardedFrom ?? '')?.name}
          onLocate={onLocate} onActions={() => onActions(message)} onThread={() => onThread(message.id)}
          threadParticipants={[...new Set(threads.get(message.id)?.map(item => item.authorId))].slice(0, 3)
            .map((id) => byId.get(id))
            .filter((user): user is User => user !== undefined)}
          onToggleReaction={(kind) => onToggleReaction(message.id, kind)}
        />
      </Fragment>)}
    </div>
  );
}
