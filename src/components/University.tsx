import { useState } from 'react';
import type { User } from '../types';
import { IconArrow, IconChats, IconSearch } from './icons';
import { Avatar } from './Avatar';
import styles from './Sidebar.module.css';

const roles: Record<string, string> = {
  'u-darya': 'Nexus · Backend-разработчик',
  'u-timur': 'Nexus · Разработчик',
  'u-oleg': 'Nexus · Разработчик',
  'u-marina': 'Ассистент',
  'u-ivan': 'Кафедра информатики',
};

function affiliation(user: User) {
  return user.id === 'u-ivan' ? 'Преподаватель' : 'Студент · Б23-514';
}

export function Directory({ people, onDirect }: { people: User[]; onDirect: (person: User) => void }) {
  const [query, setQuery] = useState('');
  const [online, setOnline] = useState(false);
  const filtered = people.filter(user => (!online || user.online)
    && ([user.name, affiliation(user), roles[user.id]].join(' ')).toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <div className={styles.heading}>
      <h2>Люди</h2>
      <button type="button" className={styles.online} aria-pressed={online} onClick={() => setOnline(!online)}>
        В сети
      </button>
    </div>
    <div className={styles.searchRow}>
      <div className={styles.search}>
        <IconSearch size={18} />
        <input aria-label="Поиск людей" type="search" placeholder="Имя, группа или команда"
          value={query} onChange={event => setQuery(event.target.value)} />
      </div>
    </div>
    <div className={styles.list}>
      <h3 className={styles.sectionTitle}>Университет и команды</h3>
      {filtered.map(person => <button key={person.id} type="button" className={styles.contact}
        onClick={() => onDirect(person)} title={'Написать · ' + person.name}>
        <Avatar {...person} />
        <span><strong>{person.name}</strong><small>{affiliation(person)}</small><small>{roles[person.id]}</small></span>
        <IconChats size={18} />
      </button>)}
      {!filtered.length && <p className={styles.empty}>Никого не нашли</p>}
    </div>
  </>;
}

const lessons = [
  { title: 'Математический анализ', time: '09:00', room: 'Корпус К · Ауд. 314', chat: 'c-general' },
  { title: 'Алгоритмы и структуры данных', time: '10:45', room: 'Корпус Б · Ауд. 208', chat: 'g-backend' },
];

export function Schedule({ onSelect }: { onSelect: (id: string) => void }) {
  const [index, setIndex] = useState(0);
  const days = Array.from({ length: 7 }, (_, offset) => {
    const day = new Date();
    day.setDate(day.getDate() + offset);
    return day;
  });
  const selected = days[index];
  return <>
    <div className={styles.heading}>
      <h2>Календарь</h2>
      {index !== 0 && <button className={styles.today} onClick={() => setIndex(0)}>Сегодня</button>}
    </div>
    <div className={styles.list}>
      <div className={styles.cover}>
        <strong>{selected.toLocaleDateString('ru', { month: 'long', year: 'numeric' })}</strong>
        <div className={styles.days}>
          {days.map((day, i) => <button key={i} aria-pressed={i === index}
            aria-label={day.toLocaleDateString('ru', { weekday: 'long', day: 'numeric', month: 'long' })}
            onClick={() => setIndex(i)}>
            <small>{day.toLocaleDateString('ru', { weekday: 'short' })}</small>
            {day.getDate()}
          </button>)}
        </div>
      </div>
      <h3 className={styles.sectionTitle}>
        {selected.toLocaleDateString('ru', { weekday: 'long', day: 'numeric', month: 'long' })}
      </h3>
      {lessons.map(lesson => <button type="button" key={lesson.time} className={styles.lesson}
        onClick={() => onSelect(lesson.chat)}>
        <time>{lesson.time}</time>
        <span>
          <strong>{lesson.title}</strong>
          <small>{lesson.room}</small>
          <small>Иван Петров</small>
          <span>Открыть чат <IconArrow size={14} /></span>
        </span>
      </button>)}
      <p className={styles.empty}>Демонстрационное расписание</p>
    </div>
  </>;
}
