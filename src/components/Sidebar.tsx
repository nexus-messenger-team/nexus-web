import { useState } from 'react';
import type { Chat, ChatKind, User } from '../types';
import { Account } from './Account';
import { Avatar } from './Avatar';
import { IconCalendar, IconChats, IconCompose, IconFilter, IconMoon, IconSearch, IconStar, IconSun, IconUsers } from './icons';
import { LogoMark } from './Logo';
import { Directory, Schedule } from './University';
import styles from './Sidebar.module.css';

interface SidebarProps {
  chats: Chat[];
  drafts: Record<string, string>;
  activeChatId: string;
  currentUser: User;
  users: User[];
  onDirect: (person: User) => void;
  theme: 'dark' | 'light';
  favoriteChatIds: ReadonlySet<string>;
  onToggleTheme: () => void;
  onLogout?: () => Promise<void>;
  onSelectChat: (chatId: string) => void;
}

const filters: Array<{ id: 'all' | ChatKind; title: string }> = [
  { id: 'all', title: 'Все типы' },
  { id: 'channel', title: 'Каналы' },
  { id: 'group', title: 'Группы' },
  { id: 'direct', title: 'Личные' },
];

const views = [
  { id: 'all', title: 'Все', empty: 'Нет чатов' },
  { id: 'unread', title: 'Новые', empty: 'Все чаты прочитаны' },
  { id: 'favorites', title: 'Избранное', empty: 'Нажмите звезду в шапке чата, чтобы добавить его сюда.' },
] as const;

const tabs = [
  { id: 'chats', label: 'Чаты', icon: IconChats },
  { id: 'people', label: 'Люди', icon: IconUsers },
  { id: 'calendar', label: 'Календарь', icon: IconCalendar },
] as const;

export function Sidebar({
  chats, drafts, activeChatId, currentUser, users, onDirect, theme, favoriteChatIds,
  onToggleTheme, onLogout, onSelectChat,
}: SidebarProps) {
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('chats');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | ChatKind>('all');
  const [viewId, setViewId] = useState<(typeof views)[number]['id']>('all');
  const view = views.find(({ id }) => id === viewId) ?? views[0];
  const needle = query.trim().toLowerCase();
  const visible = chats.filter(chat => {
    if (viewId === 'unread' && chat.unread === 0) return false;
    if (viewId === 'favorites' && !favoriteChatIds.has(chat.id)) return false;
    return (filter === 'all' || chat.kind === filter)
      && [chat.title, chat.preview, drafts[chat.id]].some(value => value?.toLowerCase().includes(needle));
  });
  const emptyMessage = needle || filter !== 'all' ? 'Ничего не найдено' : view.empty;
  const unreadCount = chats.reduce((count, chat) => count + chat.unread, 0);
  const themeName = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';

  function showChats() {
    setTab('chats');
    setQuery('');
    setFilter('all');
    setViewId('all');
  }

  return (
    <nav className={styles.sidebar} aria-label="Nexus">
      <div className={styles.rail}>
        <div className={styles.railBrand}><LogoMark size={36} /></div>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className={styles.navItem}
            aria-label={label} title={label} aria-pressed={tab === id}
            onClick={() => id === 'chats' ? showChats() : setTab(id)}>
            <Icon size={22} />
            <span>{label}</span>
            {id === 'chats' && unreadCount > 0 && <span className={styles.railBadge}>{unreadCount}</span>}
          </button>
        ))}
        <Account theme={theme} onToggleTheme={onToggleTheme} name={currentUser.name} onLogout={onLogout}>
          <Avatar {...currentUser} />
        </Account>
      </div>
      <div className={styles.panel}>
        {tab === 'people' && <Directory people={users.filter(user => user.id !== currentUser.id)}
          onDirect={user => { showChats(); onDirect(user); }} />}
        {tab === 'calendar' && <Schedule onSelect={id => { showChats(); onSelectChat(id); }} />}
        {tab === 'chats' && <>
          <div className={styles.heading}>
            <h2>Чаты</h2>
            <span className={styles.chatCount} aria-label={'Чатов в списке ' + visible.length}>{visible.length}</span>
            <button type="button" className={styles.iconButton} aria-label={themeName} title={themeName} onClick={onToggleTheme}>
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
            <button type="button" className={styles.compose} aria-label="Новый разговор" title="Новый разговор" onClick={() => setTab('people')}>
              <IconCompose size={21} />
            </button>
          </div>
          <div className={styles.searchRow}>
            <div className={styles.search}>
              <IconSearch size={18} />
              <input aria-label="Поиск по чатам" type="search" placeholder="Поиск по чатам"
                value={query} onChange={event => setQuery(event.target.value)} />
            </div>
            <label className={styles.iconButton} data-active={filter !== 'all'} title="Тип чата">
              <IconFilter />
              <select aria-label="Тип чата" value={filter} onChange={event => setFilter(event.target.value as typeof filter)}>
                {filters.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </label>
          </div>
          <div className={styles.filters} role="group" aria-label="Списки чатов">
            {views.map(({ id, title }) => (
              <button key={id} type="button" aria-pressed={viewId === id} onClick={() => setViewId(id)}>
                {id === 'favorites' && <IconStar size={15} />}{title}
                {id === 'unread' && unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
              </button>
            ))}
          </div>
        <div className={styles.list}>
          {(['channel', 'group', 'direct'] as const).map((kind) => {
            const rows = visible.filter((chat) => chat.kind === kind);
            if (!rows.length) return null;
            const heading = { channel: 'Каналы', group: 'Группы', direct: 'Личные сообщения' }[kind];
            return (
              <section key={kind}>
                <h3 className={styles.sectionTitle}>{heading} <span>{rows.length}</span></h3>
                {rows.map((chat) => (
                  <button
                    key={chat.id}
                    className={styles.item}
                    aria-current={chat.id === activeChatId ? 'page' : undefined}
                    onClick={() => onSelectChat(chat.id)}
                  >
                    <Avatar initials={chat.initials} portrait={chat.portrait} color={chat.color} kind={chat.kind} symbol={chat.symbol} online={chat.online} />
                    <span className={styles.itemText}>
                      <span className={styles.itemTitle}>{favoriteChatIds.has(chat.id) && <IconStar size={13} />}{chat.title}</span>
                      <span className={styles.itemPreview}>{drafts[chat.id]?.trim() ? <><b>Черновик · </b>{drafts[chat.id]}</> : chat.preview}</span>
                    </span>
                    {(chat.lastActivity || chat.unread > 0) && (
                      <span className={styles.itemMeta}>
                        {chat.lastActivity && <span>{chat.lastActivity}</span>}
                        {chat.unread > 0 && (
                          <span className={styles.badge}>
                            {chat.unread}<span className="visually-hidden"> непрочитанных</span>
                          </span>
                        )}
                      </span>
                    )}
                  </button>
                ))}
              </section>
            );
          })}

          {visible.length === 0 && (
            <p className={styles.empty}>{emptyMessage}</p>
          )}
        </div>
        </>}
      </div>
    </nav>
  );
}
