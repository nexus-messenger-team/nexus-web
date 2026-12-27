import { Avatar } from './components/Avatar';
import { IconChats, IconSearch } from './components/icons';
import { SidePanel } from './components/SidePanel';
import { useEffect, useState } from 'react';
import { ChatDetails } from './components/ChatDetails';
import { ChatHeader } from './components/ChatHeader';
import { MessageActions, type Action } from './components/MessageActions';
import { excerpt, newMessage, toggle, useHistory } from './data/history';
import { Composer } from './components/Composer';
import { MessageList } from './components/MessageList';
import { Sidebar } from './components/Sidebar';
import {
  chats as initialChats,
  currentUserId as demoId,
  users as demoUsers,
} from './data/mock';
import type { Attachment, Chat, User, ReactionKind, Voice } from './types';
import type { Profile } from './api/client';
import styles from './App.module.css';

function readChatIds(favoriteChatsKey: string): Set<string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(favoriteChatsKey) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

const directId = (id: string) => 'd-' + id.replace(/^u-/, '');

function directChat(person: User): Chat {
  return {
    id: directId(person.id), kind: 'direct', title: person.name, initials: person.initials,
    portrait: person.portrait, color: person.color, online: person.online, preview: 'Начните разговор', unread: 0,
  };
}

interface AppProps {
  profile?: Profile;
  onLogout?: () => Promise<void>;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function App({ profile, onLogout, theme, onToggleTheme }: AppProps) {
  const email = profile?.email;
  const scope = email ? 'account:' + email : 'demo';
  const favoriteChatsKey = email ? 'nexus.favoriteChats:' + scope : 'nexus.favoriteChats';
  const currentUserId = email ? 'self' : demoId;
  const users = profile ? [...demoUsers, {
    id: currentUserId, name: `${profile.first_name} ${profile.last_name}`,
    initials: (Array.from(profile.first_name)[0] + Array.from(profile.last_name)[0]).toUpperCase(),
    color: 'var(--color-brand)', online: true,
  }] : demoUsers;
  const [details, setDetails] = useState(false);
  const [search, setSearch] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [favoriteChatIds, setFavoriteChatIds] = useState(() => readChatIds(favoriteChatsKey));
  const directKey = 'nexus.direct:' + scope;
  const [chatRows, setChats] = useState(() => {
    const saved = readChatIds(directKey);
    return [...users.filter(person => person.id !== currentUserId && saved.has(person.id)
      && !initialChats.some(chat => chat.id === directId(person.id))).map(directChat), ...initialChats];
  });
  const { messages, change, error } = useHistory(scope);
  const [thread, setThread] = useState<string>();
  const [actionId, setActionId] = useState<string>();
  const [compose, setCompose] = useState<{ kind: 'reply' | 'edit' | 'forward'; id: string }>();
  const [actionText, setActionText] = useState('');
  const chats = chatRows.map(chat => {
    const top = messages.filter(item => item.chatId === chat.id && !item.threadId);
    const last = top.at(-1);
    if (!last || !top.some(item => item.created || item.edited || item.deleted)) return chat;
    return { ...chat, preview: last.deleted ? excerpt(last) : (last.authorId === currentUserId ? 'Вы: ' : '') + excerpt(last),
      lastActivity: last.time };
  });
  const [activeChatId, setActiveChatId] = useState(initialChats[0].id);
  // На узком экране виден либо список чатов, либо открытый чат.
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');

  const currentUser = users.find((user) => user.id === currentUserId) ?? users[0];
  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? chats[0];
  const activeMessages = messages.filter((message) => message.chatId === activeChat.id);


  const contextMessage = messages.find(m => m.id === compose?.id && !m.deleted);
  const actionMessage = messages.find(m => m.id === actionId && !m.deleted);
  const parent = activeMessages.find(m => m.id === thread);
  function openThread(id?: string) {
    setDetails(false);
    setThread(id);
    setSearch(null);
    setCompose(current => contextMessage?.threadId ? undefined : current);
  }
  useEffect(() => {
    try {
      localStorage.setItem(favoriteChatsKey, JSON.stringify([...favoriteChatIds]));
    } catch {
      // Избранным можно пользоваться в течение сеанса, даже если хранилище отключено.
    }
  }, [favoriteChatIds, favoriteChatsKey]);

  function toggleFavorite() {
    const chatId = activeChat.id;
    setFavoriteChatIds((previous) => {
      const next = new Set(previous);
      if (next.has(chatId)) next.delete(chatId);
      else next.add(chatId);
      return next;
    });
  }

  function openDirect(person: User) {
    const chat = directChat(person);
    if (!chatRows.some(row => row.id === chat.id)) {
      setChats(rows => [chat, ...rows]);
      const ids = readChatIds(directKey);
      ids.add(person.id);
      try { localStorage.setItem(directKey, JSON.stringify([...ids])); } catch { /* Доступно до перезагрузки. */ }
    }
    selectChat(chat.id);
  }

  function selectChat(chatId: string) {
    openThread(); setCompose(undefined); setActionId(undefined);

    setActiveChatId(chatId);
    setMobileView('chat');
    // Открытый чат считается прочитанным.
    setChats((prev) => prev.map((chat) => (chat.id === chatId ? { ...chat, unread: 0 } : chat)));
  }

  function toggleReaction(messageId: string, kind: ReactionKind) {
    void change(items => items.map(m => m.id === messageId && !m.deleted ? toggle(m, kind) : m));
  }

  function locateMessage(id: string) {
    openThread(messages.find(m => m.id === id)?.threadId);
    setSearch(null);
    setDetails(false);
    requestAnimationFrame(() => {
      const row = document.getElementById(`message-${id}`);
      row?.scrollIntoView({ block: 'center' });
      row?.focus({ preventScroll: true });
    });
  }

  function compositionFor(threadId?: string) {
    return (compose?.kind === 'forward' ? !threadId : contextMessage?.threadId === threadId) ? compose : undefined;
  }

  async function sendMessage(threadId: string | undefined, content: { text?: string; attachment?: Attachment; voice?: Voice }) {
    const { text } = content;
    const scope = threadId ?? activeChatId;
    const compose = compositionFor(threadId);
    const target = contextMessage;
    if (compose && !target) { setCompose(undefined); return false; }
    const editing = compose?.kind === 'edit';
    const forwarding = compose?.kind === 'forward';
    const message = newMessage(activeChatId, currentUserId, { ...content, threadId, replyTo: compose?.kind === 'reply' ? target?.id : undefined });
    let sourceMissing = false;
    const ok = await change(items => {
      if (forwarding) {
        const original = items.find(item => item.id === target?.id && !item.deleted);
        if (!original) {
          sourceMissing = true;
          return items;
        }
        const copy = newMessage(activeChatId, currentUserId, { text: original.text, bullets: original.bullets,
          attachment: original.attachment, voice: original.voice, forwardedFrom: original.forwardedFrom ?? original.authorId });
        return text ? [...items, message, copy] : [...items, copy];
      }
      if (editing) return items.map(m => m.id === target?.id && m.authorId === currentUserId && !m.deleted
        ? { ...m, text, edited: true } : m);
      return [...items, message];
    });
    if (sourceMissing) return false;
    if (ok) {
      if (!editing && !forwarding && text) setDrafts(prev => prev[scope] === text || prev[scope]?.trim() === text ? { ...prev, [scope]: '' } : prev);
      setCompose(current => current === compose ? undefined : current); setSearch(null);
    }
    return ok;
  }

  async function act(action: Action, to?: string) {
    const source = actionMessage;
    setActionId(undefined);
    if (!source) return;
    if (action === 'thread') { openThread(source.id); return; }
    if (action === 'reply' || action === 'edit') {
      if (action === 'edit') setActionText(source.text ?? '');
      setCompose({ kind: action, id: source.id }); return;
    }
    if (action === 'forward' && to) {
      selectChat(to);
      setActionText('');
      setCompose({ kind: 'forward', id: source.id });
      return;
    }
    if (action === 'delete' && source.authorId === currentUserId) {
      await change(items => items.map(m => m.id === source.id ? { id: m.id, chatId: m.chatId, authorId: m.authorId,
        created: m.created, time: m.time, threadId: m.threadId, reactions: [], deleted: true } : m));
      if (compose?.id === source.id) setCompose(undefined);
    }
  }

  function conversation(threadId?: string) {
    const scope = threadId ?? activeChatId;
    const compose = compositionFor(threadId);
    return <>
      {threadId === thread && error && <div role="status" className={styles.notice}>{error}</div>}
      {threadId === thread && search !== null && (
        <div className={styles.find}>
          <input autoFocus type="search" aria-label="Найти сообщение" placeholder="Найти сообщение"
            value={search} onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); setSearch(null); } }} />
          <button type="button" onClick={() => setSearch(null)}>Готово</button>
        </div>
      )}
      <MessageList
        key={`${scope}:${mobileView}`}
        messages={activeMessages.filter(m => m.threadId === threadId)}
        all={activeMessages}
        onLocate={locateMessage} onThread={id => openThread(id === thread ? undefined : id)} onActions={m => setActionId(m.id)}
        activeThread={threadId ? undefined : thread} query={threadId === thread ? search?.trim() ?? '' : ''}
        users={users}
        onToggleReaction={toggleReaction}
      />
      <Composer discussion={!!threadId} key={`${scope}:${mobileView}:${compose?.kind ?? ""}:${compose?.id ?? ""}`} text={compose && compose.kind !== 'reply' ? actionText : drafts[scope] ?? ''}
        mode={compose?.kind} contextId={compose && compose.kind + compose.id}
        context={contextMessage && excerpt(contextMessage)}
        attachment={compose?.kind === 'forward' ? contextMessage?.attachment?.name : undefined}
        contextAuthor={contextMessage && users.find(user => user.id === (compose?.kind === 'forward'
          ? contextMessage.forwardedFrom ?? contextMessage.authorId : contextMessage.authorId))?.name}
        onCancel={() => setCompose(undefined)}
        onTextChange={text => compose && compose.kind !== 'reply' ? setActionText(text) : setDrafts(prev => ({ ...prev, [scope]: text }))}
        onSend={(text, attachment) => sendMessage(threadId, { text, attachment })}
        onVoice={voice => sendMessage(threadId, { voice })} />
    </>;
  }

  const author = users.find(user => user.id === parent?.authorId);
  const replies = parent ? activeMessages.filter(m => m.threadId === thread && !m.deleted) : [];
  const panelOpen = !!parent || details;
  function closePanel() {
    if (details) setDetails(false);
    else openThread();
  }

  return (
    <div data-panel={panelOpen} className={styles.app} data-view={mobileView}>
      <div className={styles.sidebarPane}>
        <Sidebar drafts={drafts}
          chats={chats}
          activeChatId={activeChat.id}
          currentUser={currentUser}
          users={users}
          onDirect={openDirect}
          theme={theme}
          favoriteChatIds={favoriteChatIds}
          onToggleTheme={onToggleTheme}
          onLogout={onLogout}
          onSelectChat={selectChat}
        />
      </div>

      <main className={styles.chatPane}>
        <ChatHeader
          chat={activeChat}
          authors={users.filter(user => activeMessages.some(message => message.authorId === user.id))}
          detailsOpen={details}
          onToggleDetails={() => { openThread(); setDetails(!details); }}
          onSearch={() => {
            if (panelOpen) openThread();
            setSearch(panelOpen || search === null ? '' : null);
          }}
          isFavorite={favoriteChatIds.has(activeChat.id)}
          onToggleFavorite={toggleFavorite}
          onBack={() => setMobileView('list')}
        />
        {conversation()}
      </main>
      {details && <ChatDetails key={activeChat.id} messages={activeMessages} users={users}
        onLocate={locateMessage} onClose={closePanel} onThread={openThread} />}
      {parent && <SidePanel title="Обсуждение" icon={<IconChats size={19} />} onClose={closePanel}
        count={replies.length} subtitle={activeChat.title}
        action={<button aria-label="Поиск в обсуждении" aria-pressed={search !== null}
          onClick={() => setSearch(search === null ? '' : null)}><IconSearch size={18} /></button>}>
        <button className={styles.origin} onClick={() => locateMessage(parent.id)} title="Показать в чате">
          {author && <Avatar {...author} size="lg" />}
          <span><strong>{author?.name}</strong> <time>{parent.time}</time>
            <span>{excerpt(parent)}</span>
          </span>
          <span aria-hidden="true">↗</span>
        </button>
        {conversation(parent.id)}
      </SidePanel>}
      {actionMessage && <MessageActions own={actionMessage.authorId === currentUserId} key={actionMessage.id} message={actionMessage} chats={chats}
        onClose={() => setActionId(undefined)} onAction={act}
        onReact={kind => { toggleReaction(actionMessage.id, kind); setActionId(undefined); }} />}
    </div>
  );
}
