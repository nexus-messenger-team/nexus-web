import { useCallback, useEffect, useState } from 'react';
import { messages as initialMessages } from './mock';
import type { Message, ReactionKind } from '../types';

export function excerpt(message?: Message) {
  if (!message || message.deleted) return 'Сообщение удалено';
  return message.text || message.attachment?.name || (message.voice ? 'Голосовое сообщение' : '');
}

export function newMessage(chatId: string, authorId: string, content: Partial<Message>): Message {
  const now = new Date();
  return { ...content, id: crypto.randomUUID(), chatId, authorId,
    time: now.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' }),
    created: now.toISOString(), reactions: [] };
}

export function toggle(message: Message, kind: ReactionKind): Message {
  const existing = message.reactions.find(item => item.kind === kind);
  const reactions = existing
    ? message.reactions.map(item => item.kind === kind
      ? { ...item, mine: !item.mine, count: item.count + (item.mine ? -1 : 1) } : item).filter(item => item.count > 0)
    : [...message.reactions, { kind, mine: true, count: 1 }];
  return { ...message, reactions };
}

type Update = (messages: Message[]) => Message[];
let database: Promise<IDBDatabase> | undefined;
function openHistory() {
  if (!database) database = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('nexus-messaging', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('history');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

// Чтение и изменение в одной транзакции сохраняет сообщения из параллельных вкладок.
async function history(key: string, update?: Update): Promise<Message[]> {
  const db = await openHistory();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('history', update ? 'readwrite' : 'readonly');
    const table = tx.objectStore('history');
    const request = table.get(key);
    let result: Message[];
    request.onsuccess = () => {
      result = request.result ?? initialMessages;
      if (update) {
        result = update(result);
        table.put(result, key);
      }
    };
    tx.oncomplete = () => {
      // Демоистория без даты остаётся первой. При равных датах сохраняем порядок добавления.
      const timestamp = (message: Message) => message.created ? Date.parse(message.created) : 0;
      resolve(result.slice().sort((a, b) => timestamp(a) - timestamp(b)));
    };
    tx.onabort = () => reject(tx.error ?? Error('Transaction aborted'));
  });
}

function openChannel(name: string) {
  try {
    return new BroadcastChannel(name);
  } catch {
    // Сохранение в IndexedDB работает и без синхронизации вкладок.
    return null;
  }
}

export function useHistory(scope: string = 'demo') {
  // Существующая локальная переписка принадлежит деморежиму.
  const suffix = scope === 'demo' ? '' : `:${scope}`;
  const key = `messages${suffix}`;
  const channelName = `nexus-history${suffix}`;
  const [messages, setMessages] = useState(initialMessages);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const items = await history(key);
        if (active) setMessages(items);
      } catch {
        if (active) setError('Не удалось открыть историю в этом браузере.');
      }
    }
    const channel = openChannel(channelName);
    if (channel) channel.onmessage = refresh;
    void refresh();
    return () => { active = false; channel?.close(); };
  }, [key, channelName]);
  const change = useCallback(async (update: Update) => {
    try {
      setMessages(await history(key, update));
      setError('');
    } catch {
      setError('Изменения не сохранились. Проверь свободное место и повтори.');
      return false;
    }
    const channel = openChannel(channelName);
    channel?.postMessage('changed');
    channel?.close();
    return true;
  }, [key, channelName]);
  return { messages, change, error };
}
