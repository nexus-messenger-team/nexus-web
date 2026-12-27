import { useEffect, useState } from 'react';
import type { Attachment, Message as MessageData, ReactionKind, User } from '../types';
import { Avatar } from './Avatar';
import { VoicePlayer } from './Voice';
import { excerpt } from '../data/history';
import { Reactions } from './Reactions';
import styles from './Message.module.css';

interface MessageProps {
  selected: boolean;
  message: MessageData;
  author: User;
  /** Участники треда, уже найденные по id. */
  threadParticipants: User[];
  replyCount: number;
  quoted?: MessageData;
  quoteAuthor?: string;
  forwardAuthor?: string;
  onActions: () => void;
  onThread: () => void;
  onLocate: (id: string) => void;
  onToggleReaction: (kind: ReactionKind) => void;
}

/** Русское склонение: 1 ответ, 2 ответа, 5 ответов. */
function repliesLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return `${count} ответ`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} ответа`;
  }
  return `${count} ответов`;
}

export function Message({ selected, message, author, threadParticipants, replyCount, quoted, quoteAuthor, forwardAuthor, onActions, onThread, onLocate, onToggleReaction }: MessageProps) {
  const { text, bullets, attachment, voice } = message;
  return (
    <article data-selected={selected} id={`message-${message.id}`} tabIndex={-1} className={styles.message}
      onContextMenu={e => { if (!message.deleted && !window.getSelection()?.toString()) { e.preventDefault(); onActions(); } }}>
      <Avatar initials={author.initials} portrait={author.portrait} color={author.color} size="lg" />

      <div className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.author}>{author.name}</span>
          <time className={styles.time}>{message.time}{message.edited ? ' · изменено' : ''}</time>
          {!message.deleted && <button type="button" data-actions className={styles.more} onClick={onActions}
            aria-label={`Действия с сообщением от ${author.name}`} title="Действия с сообщением">•••</button>}
        </div>

        {message.deleted && <span className={styles.time}>Сообщение удалено</span>}
        {forwardAuthor && <span className={styles.time}>Переслано · {forwardAuthor}</span>}
        {message.replyTo && <button className={styles.quote} disabled={!quoted || quoted.deleted}
          onClick={() => quoted && onLocate(quoted.id)}><strong>{quoteAuthor ?? 'Ответ'}</strong>{excerpt(quoted)}</button>}
        {text && <p className={styles.text}>{text}</p>}

        {bullets && (
          <ul className={styles.bullets}>
            {bullets.map((bullet) => (
              <li key={bullet.text}>
                {bullet.text}
                {bullet.mention && <span className={styles.mention}> @{bullet.mention}</span>}
              </li>
            ))}
          </ul>
        )}

        {attachment && <FileLink attachment={attachment} />}

        {voice && <VoicePlayer voice={voice} />}

        <Reactions reactions={message.reactions} onToggle={onToggleReaction} />

        {replyCount > 0 && (
          <button className={styles.thread} aria-expanded={selected} onClick={onThread}>
            <span className={styles.threadAvatars}>
              {threadParticipants.map((user) => (
                <Avatar key={user.id} initials={user.initials} portrait={user.portrait} color={user.color} size="sm" />
              ))}
            </span>
            {repliesLabel(replyCount)}
          </button>
        )}
      </div>
    </article>
  );
}

function FileLink({ attachment }: { attachment: Attachment }) {
  const { blob, name } = attachment;
  const [localURL, setLocalURL] = useState<string>();
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob.slice(0, blob.size, 'application/octet-stream'));
    setLocalURL(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  // У старых демосообщений ссылка на PDF не сохранялась.
  const href = blob ? localURL : attachment.url ?? (name === 'Экран входа.pdf' ? '/login.pdf' : undefined);
  return (
    <a className={styles.attachment} href={href} download={blob ? name : undefined}
      target={blob ? undefined : '_blank'} rel="noopener noreferrer">
      <span className={styles.fileTile} aria-hidden="true">
        {attachment.ext}
      </span>
      <span className={styles.fileText}>
        <span className={styles.fileName}>{attachment.name}</span>
        <span className={styles.fileMeta}>{attachment.meta}</span>
      </span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={blob ? 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4' : 'M7 17 17 7M7 7h10v10'} />
      </svg>
    </a>
  );
}
