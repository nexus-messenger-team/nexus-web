// Модель данных фронтенда. Пока её наполняют моки из data/mock.ts;
// когда появятся эндпоинты, эти же типы станут формой ответов API.

export type ChatKind = 'channel' | 'group' | 'direct';

export interface User {
  id: string;
  name: string;
  initials: string;
  portrait?: string;
  /** Базовый оттенок аватара. */
  color: string;
  online?: boolean;
}

export interface Chat {
  id: string;
  kind: ChatKind;
  symbol?: 'launch' | 'news' | 'code' | 'layers';
  title: string;
  initials: string;
  portrait?: string;
  color: string;
  /** Последнее сообщение для строки в списке чатов. */
  preview: string;
  lastActivity?: string;
  unread: number;
  /** Для каналов и групповых чатов. */
  membersCount?: number;
  /** Для личных чатов: показывать ли точку «в сети». */
  online?: boolean;
}

export type ReactionKind = 'like' | 'done' | 'fire' | 'heart' | 'eyes' | 'star';

export interface Reaction {
  kind: ReactionKind;
  count: number;
  /** Поставил ли реакцию текущий пользователь. */
  mine: boolean;
}

export type Attachment = ({ url: string; blob?: never } | { blob: Blob; url?: never }) & {
  name: string;
  /** Расширение для плитки файла: PDF, DOC и так далее. */
  ext: string;
  meta: string;
};

export interface Voice {
  durationSec: number;
  blob?: Blob;
  url?: string;
  /** Высоты столбиков волны в пикселях. */
  bars: number[];
}

export interface Bullet {
  text: string;
  /** Имя упомянутого пользователя, показывается после текста. */
  mention?: string;
}

export interface Message {
  id: string;
  chatId: string;
  authorId: string;
  /** Время в формате ЧЧ:ММ. */
  time: string;
  text?: string;
  bullets?: Bullet[];
  attachment?: Attachment;
  voice?: Voice;
  reactions: Reaction[];
  threadId?: string;
  replyTo?: string;
  forwardedFrom?: string;
  edited?: boolean;
  deleted?: boolean;
  created?: string;
}
