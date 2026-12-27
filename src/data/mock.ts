import olegPortrait from '../assets/avatars/oleg.jpg';
import timurPortrait from '../assets/avatars/timur.jpg';
import daryaPortrait from '../assets/avatars/darya.jpg';
import marinaPortrait from '../assets/avatars/marina.jpg';
import type { Chat, Message, User } from '../types';

// Временные данные, чтобы интерфейс можно было смотреть без бэкенда.
// Каждый экспорт отсюда позже заменится запросом к API.

export const currentUserId = 'u-marina';

export const users: User[] = [
  { id: 'u-marina', portrait: marinaPortrait, name: 'Марина Орлова', initials: 'МО', color: '#2A56B0', online: true },
  { id: 'u-darya', portrait: daryaPortrait, name: 'Дарья Ким', initials: 'ДК', color: '#0F766E', online: true },
  { id: 'u-timur', portrait: timurPortrait, name: 'Тимур Гасанов', initials: 'ТГ', color: '#9A4A1C' },
  { id: 'u-oleg', portrait: olegPortrait, name: 'Олег Сафонов', initials: 'ОС', color: '#6D3FC4' },
  { id: 'u-ivan', name: 'Иван Петров', initials: 'ИП', color: '#3478B9', online: true },
];

export const chats: Chat[] = [
  {
    id: 'c-launch',
    symbol: 'launch',
    kind: 'channel',
    title: 'Запуск 1.0',
    initials: 'ЗП',
    color: '#3B6FD4',
    preview: 'Дарья: Отправляю финальные варианты',
    lastActivity: '15:48',
    unread: 0,
    membersCount: 14,
  },
  {
    id: 'c-general',
    kind: 'channel',
    title: 'Общий',
    initials: 'ОБ',
    color: '#8A5A00',
    preview: 'Олег: Созвон переносим на четверг',
    lastActivity: '14:13',
    unread: 3,
    membersCount: 32,
  },
  {
    id: 'c-news',
    symbol: 'news',
    kind: 'channel',
    title: 'Новости',
    initials: 'НО',
    color: '#B42357',
    preview: 'Марина: Обновила гайд по релизам',
    lastActivity: '12:18',
    unread: 0,
    membersCount: 32,
  },
  {
    id: 'g-backend',
    symbol: 'code',
    kind: 'group',
    title: 'Бэкенд',
    initials: 'БЭ',
    color: '#5B5BD6',
    preview: 'Тимур: Access-лог готов к ревью',
    lastActivity: '11:40',
    unread: 1,
    membersCount: 4,
  },
  {
    id: 'g-design',
    symbol: 'layers',
    kind: 'group',
    title: 'Дизайн-ревью',
    initials: 'ДР',
    color: '#0E7490',
    preview: 'Дарья: Посмотрите второй вариант',
    lastActivity: '10:05',
    unread: 0,
    membersCount: 5,
  },
  {
    id: 'd-darya',
    portrait: daryaPortrait,
    kind: 'direct',
    title: 'Дарья Ким',
    initials: 'ДК',
    color: '#0F766E',
    preview: 'Беру макеты в работу',
    lastActivity: '09:50',
    unread: 0,
    online: true,
  },
  {
    id: 'd-timur',
    portrait: timurPortrait,
    kind: 'direct',
    title: 'Тимур Гасанов',
    initials: 'ТГ',
    color: '#9A4A1C',
    preview: 'Давай после обеда',
    lastActivity: '12:15',
    unread: 0,
  },
  {
    id: 'd-oleg',
    portrait: olegPortrait,
    kind: 'direct',
    title: 'Олег Сафонов',
    initials: 'ОС',
    color: '#6D3FC4',
    preview: 'Договорились',
    lastActivity: '12:08',
    unread: 0,
  },
];

const voiceBars = [
  8, 14, 22, 12, 26, 18, 10, 20, 6, 16, 14, 24, 16, 8, 20, 26, 12, 18, 10, 22, 14, 8, 16, 24, 12,
  18, 6, 20, 14, 10, 22, 8, 16, 12, 4, 4,
];

export const messages: Message[] = [
  {
    id: 'general-1', chatId: 'c-general', authorId: 'u-timur', time: '14:02',
    text: 'Во сколько встречаемся на этой неделе?', reactions: [],
  },
  {
    id: 'general-2', chatId: 'c-general', authorId: 'u-darya', time: '14:09',
    text: 'В четверг после пар смогу показать макеты.', reactions: [],
  },
  {
    id: 'general-3', chatId: 'c-general', authorId: 'u-oleg', time: '14:13',
    text: 'Созвон переносим на четверг, в 18:00. Ссылку пришлю сюда.', reactions: [],
  },
  {
    id: 'news-1', chatId: 'c-news', authorId: 'u-marina', time: '12:18',
    text: 'Обновила гайд по релизам. Добавила раздел про откат миграций.', reactions: [],
  },
  {
    id: 'backend-1', chatId: 'g-backend', authorId: 'u-timur', time: '11:40',
    text: 'Access-лог готов к ревью. Кто сможет сегодня посмотреть?', reactions: [],
  },
  {
    id: 'design-1', chatId: 'g-design', authorId: 'u-darya', time: '10:05',
    text: 'Посмотрите второй вариант. Как вам тёмная тема?', reactions: [],
    attachment: { url: '/login.pdf', name: 'Экран входа.pdf', ext: 'PDF', meta: '2 страницы' },
  },
  {
    id: 'dm-timur-1', chatId: 'd-timur', authorId: 'u-timur', time: '12:15',
    text: 'Давай после обеда', reactions: [],
  },
  {
    id: 'dm-oleg-1', chatId: 'd-oleg', authorId: 'u-oleg', time: '12:08',
    text: 'Договорились', reactions: [],
  },
  {
    id: 'dm-darya-1', chatId: 'd-darya', authorId: 'u-marina', time: '09:42',
    text: 'Дарья, посмотришь экран входа перед ревью?', reactions: [],
  },
  {
    id: 'dm-darya-2', chatId: 'd-darya', authorId: 'u-darya', time: '09:50',
    text: 'Беру макеты в работу', reactions: [],
  },
  {
    id: 'm-1',
    chatId: 'c-launch',
    authorId: 'u-marina',
    time: '09:24',
    text: 'Доброе утро, коллеги! К пятнице закрываем релиз. Что осталось:',
    bullets: [
      { text: 'Access-лог и схема логов —', mention: 'Тимур Гасанов' },
      { text: 'Экран входа в двух вариантах —', mention: 'Дарья Ким' },
    ],
    reactions: [
      { kind: 'like', count: 12, mine: true },
      { kind: 'done', count: 7, mine: false },
      { kind: 'fire', count: 4, mine: false },
      { kind: 'heart', count: 8, mine: false },
    ],
  },
  {
    id: 'm-2',
    chatId: 'c-launch',
    authorId: 'u-darya',
    time: '10:52',
    text: 'Собрала экран входа, оба варианта лежат в одном файле.',
    attachment: { url: '/login.pdf', name: 'Экран входа.pdf', ext: 'PDF', meta: '2 страницы' },
    reactions: [],
  },
  {
    id: 'm-3',
    chatId: 'c-launch',
    authorId: 'u-timur',
    time: '11:08',
    voice: { url: "/audio/release.m4a", durationSec: 7, bars: voiceBars },
    reactions: [
      { kind: 'eyes', count: 6, mine: false },
      { kind: 'fire', count: 10, mine: false },
    ],
  },
  {
    id: 'm-4',
    chatId: 'c-launch',
    authorId: 'u-oleg',
    time: '11:31',
    text: 'Прогнал нагрузку на стейдже — ошибок нет. Подробности положил в тред.',
    reactions: [],
  },
  {
    id: 'm-5',
    chatId: 'c-launch',
    authorId: 'u-darya',
    time: '15:48',
    text: 'Отправляю финальные варианты. Жду ваши реакции до вечера.',
    reactions: [],
  },
  { id: 'r-layout', threadId: 'm-2', chatId: 'c-launch', authorId: 'u-timur', time: '11:02',
    text: 'Посмотрел оба экрана. У второго понятнее подсказка под полем входа.', reactions: [] },
  { id: 'r-layout-2', threadId: 'm-2', chatId: 'c-launch', authorId: 'u-darya', time: '11:06',
    replyTo: 'r-layout', text: 'Тогда беру второй в работу.', reactions: [] },
  { id: 'r-load', threadId: 'm-4', chatId: 'c-launch', authorId: 'u-oleg', time: '11:34',
    text: 'На последнем прогоне p99 держался около 140 мс.', reactions: [] },
];
