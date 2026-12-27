import { useRef, useState } from 'react';
import type { Message, User } from '../types';
import { duration } from './Voice';
import { Avatar } from './Avatar';
import { SidePanel } from './SidePanel';
import { excerpt } from '../data/history';
import { IconBack, IconPaperclip, IconUsers, IconChats } from './icons';
import styles from './ChatDetails.module.css';

interface Props {
  messages: Message[];
  users: User[];
  onLocate: (id: string) => void;
  onClose: () => void;
  onThread: (id: string) => void;
}

export function ChatDetails({ messages, users, onLocate, onClose, onThread }: Props) {
  const [materialsOpen, setMaterialsOpen] = useState(false);
  const navigationButton = useRef<HTMLButtonElement>(null);
  const files = messages.filter((message) => message.attachment || message.voice);
  const authorIds = new Set(messages.map((message) => message.authorId));
  const authors = users.filter((user) => authorIds.has(user.id));

  function changePage(open: boolean) {
    setMaterialsOpen(open);
    requestAnimationFrame(() => navigationButton.current?.focus());
  }

  const counts = new Map<string, number>();
  for (const message of messages) {
    if (message.threadId && !message.deleted) {
      counts.set(message.threadId, (counts.get(message.threadId) ?? 0) + 1);
    }
  }
  const discussions = messages.filter(message => counts.has(message.id));

  return (
    <SidePanel title={materialsOpen ? 'Материалы' : 'О разговоре'} onClose={onClose}
      icon={materialsOpen ? <IconPaperclip size={19} /> : <IconUsers size={19} />}>
      <div className={styles.details}>
      {materialsOpen && (
        <button type="button" className={styles.back} ref={navigationButton} onClick={() => changePage(false)}>
          <IconBack size={16} /> О разговоре
        </button>
      )}
      {materialsOpen ? (
        <Materials files={files} users={authors} onLocate={onLocate} />
      ) : (
        <>
          <section>
            <button type="button" ref={navigationButton} className={styles.openFiles} onClick={() => changePage(true)}>
              <IconPaperclip size={18} /> Материалы <span>{files.length}</span>
              <IconBack size={15} className={styles.chevron} />
            </button>
          </section>
          {discussions.length > 0 && <section>
            <h3><IconChats size={17} /> Обсуждения <span>{discussions.length}</span></h3>
            {discussions.map(message => (
              <button key={message.id} className={styles.discussion} onClick={() => onThread(message.id)}>
                <span><strong>{users.find(user => user.id === message.authorId)?.name}</strong>
                  <small>{excerpt(message)}</small></span>
                <span aria-label={'Ответов: ' + counts.get(message.id)}>{counts.get(message.id)}</span>
              </button>
            ))}
          </section>}
          <section>
            <h3>Авторы сообщений <span>{authors.length}</span></h3>
            {authors.length === 0 && <p>Пока никто не писал.</p>}
            {authors.map(user => (
              <div key={user.id} className={styles.person}>
                <Avatar initials={user.initials} portrait={user.portrait} color={user.color} online={user.online} />
                <strong>{user.name}</strong>
              </div>
            ))}
          </section>
        </>
      )}
      </div>
    </SidePanel>
  );
}

function Materials({ files, users, onLocate }: Pick<Props, 'users' | 'onLocate'> & { files: Message[] }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLocaleLowerCase('ru');
  const names = new Map(users.map(user => [user.id, user.name]));
  const visible = files.filter(message =>
    [message.attachment?.name ?? 'Голосовое сообщение', names.get(message.authorId)]
      .join(' ').toLocaleLowerCase('ru').includes(needle),
  );

  return (
    <section>
      {files.length > 0 && (
        <input type="search" className={styles.search} placeholder="Название или автор" aria-label="Поиск материалов"
          value={query} onChange={event => setQuery(event.target.value)} />
      )}
      {visible.length === 0 && <p>{files.length ? 'Ничего не найдено' : 'Здесь появятся файлы и голосовые сообщения.'}</p>}
      {visible.map(({ id, attachment, voice, time }) => (
        <button key={id} type="button" className={styles.file} data-document={!!attachment} onClick={() => onLocate(id)} title="Перейти к сообщению">
          {attachment ? (
            <span className={styles.cover} aria-hidden="true">
              <span className={styles.paper}><i /><i /><i /></span>
              <span className={styles.format}>{attachment.ext}</span>
            </span>
          ) : <span className={styles.audio} aria-hidden="true">
            {voice?.bars.slice(0, 8).map((height, index) => <i key={index} style={{ height: height * 0.7 }} />)}
          </span>}
          <span><strong>{attachment?.name ?? 'Голосовое сообщение'}</strong>
            <small>{voice ? duration(voice.durationSec) : attachment?.meta} · {time}</small>
          </span>
        </button>
      ))}
    </section>
  );
}
