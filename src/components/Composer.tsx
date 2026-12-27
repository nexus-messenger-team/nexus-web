import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { VoiceRecorder } from './Voice';
import type { Attachment, Voice } from '../types';
import { IconPaperclip, IconSend, IconSmile } from './icons';
import styles from './Composer.module.css';

const emoji = [
  ['😀', 'Радость'], ['😂', 'Смех до слёз'], ['🥰', 'Влюблённость'],
  ['😎', 'В очках'], ['😉', 'Подмигивание'], ['🤔', 'Задумчивость'],
  ['🥲', 'Улыбка со слезой'], ['😮', 'Удивление'], ['😭', 'Плач'],
  ['😅', 'Облегчение'], ['🙃', 'Перевёрнутый смайлик'], ['👀', 'Глаза'],
  ['👍', 'Нравится'], ['👏', 'Аплодисменты'], ['🙌', 'Ура'],
  ['👋', 'Привет'], ['🤝', 'Рукопожатие'], ['🙏', 'Спасибо'],
  ['❤️', 'Сердце'], ['🔥', 'Огонь'], ['✨', 'Искры'],
  ['🎉', 'Праздник'], ['🚀', 'Ракета'], ['✅', 'Готово'],
];

interface ComposerProps {
  discussion?: boolean;
  text: string;
  onTextChange: (text: string) => void;
  onSend: (text: string, attachment?: Attachment) => Promise<boolean>;
  onVoice: (voice: Voice) => Promise<boolean>;
  mode?: 'edit' | 'reply' | 'forward';
  contextAuthor?: string;
  attachment?: string;
  context?: string;
  contextId?: string;
  onCancel: () => void;
}

export function Composer({ discussion, text, onTextChange, onSend, onVoice, mode, contextAuthor, context, attachment, contextId, onCancel }: ComposerProps) {
  const inputId = discussion ? "thread-input" : "composer-input";
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const caret = useRef<number | null>(null);
  const trimmed = text.trim();
  const forwarding = mode === 'forward';
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<Attachment>();
  const showFilePicker = !forwarding && mode !== 'edit';
  const canSend = forwarding ? !!context : !!trimmed || !!file;

  function attach(selected: File) {
    const extension = selected.name.match(/\.([a-z0-9]{1,5})$/i)?.[1];
    const meta = selected.size < 1024 ? `${selected.size} Б`
      : selected.size < 1024 ** 2 ? `${Math.ceil(selected.size / 1024)} КБ`
      : `${(selected.size / 1024 ** 2).toLocaleString('ru', { maximumFractionDigits: 1 })} МБ`;
    setFile({ name: selected.name, ext: extension?.toUpperCase() ?? 'Файл', meta, blob: selected });
    inputRef.current?.focus();
  }

  useEffect(() => {
    if (!pickerOpen) return;
    function dismiss(event: Event) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        setPickerOpen(false);
      }
    }
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('focusin', dismiss);
    };
  }, [pickerOpen]);

  function insertEmoji(symbol: string) {
    const input = inputRef.current;
    if (!input) return;
    const { selectionStart, selectionEnd } = input;
    caret.current = selectionStart + symbol.length;
    onTextChange(text.slice(0, selectionStart) + symbol + text.slice(selectionEnd));
    setPickerOpen(false);
  }

  function handlePickerKey(event: KeyboardEvent<HTMLDivElement>) {
    if (!pickerOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setPickerOpen(false);
      toggleRef.current?.focus();
      return;
    }
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 };
    const step = steps[event.key];
    if (!step || !(event.target instanceof HTMLButtonElement)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-emoji]'));
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    buttons[(index + step + buttons.length) % buttons.length].focus();
  }

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
    if (caret.current !== null) {
      input.focus();
      input.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  }, [text, pickerOpen]);

  const pending = useRef(false);
  useLayoutEffect(() => { if (contextId) inputRef.current?.focus(); }, [contextId]);
  async function send() {
    if (!canSend || pending.current) return;
    pending.current = true;
    try {
      if (await onSend(trimmed, file)) setFile(current => current === file ? undefined : current);
    } finally { pending.current = false; }
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      {mode && <div className={styles.context}><div>
        <strong>{forwarding ? 'Переслать' : mode === 'edit' ? 'Изменение' : 'Ответ'}{mode !== 'edit' && contextAuthor && ' · ' + contextAuthor}</strong>
        <span>{context ?? 'Исходное сообщение удалено'}{attachment && context !== attachment && ' · ' + attachment}</span></div><button type="button" onClick={onCancel} aria-label="Отменить действие">×</button></div>}
      {file && <div className={styles.context}>
        <div><strong>{file.meta}</strong><span title={file.name}>{file.name}</span></div>
        <button type="button" onClick={() => setFile(undefined)} aria-label="Убрать файл">×</button>
      </div>}
      <div className={styles.field}>
        {showFilePicker && <>
          <input ref={fileInput} type="file" hidden onChange={event => {
            const selected = event.target.files?.[0];
            if (selected) attach(selected);
            event.target.value = '';
          }} />
          <button type="button" className={styles.attach} aria-label={file ? 'Заменить файл' : 'Прикрепить файл'}
            title={file ? 'Заменить файл' : 'Прикрепить файл'} onClick={() => fileInput.current?.click()}>
            <IconPaperclip size={22} />
          </button>
        </>}
        <label className="visually-hidden" htmlFor={inputId}>
          {discussion ? "Ответ в обсуждении" : "Сообщение"}
        </label>
        <textarea
          ref={inputRef}
          id={inputId}
          className={styles.input}
          rows={1}
          placeholder={file ? 'Подпись…' : forwarding ? 'Комментарий…' : discussion ? 'Ответить…' : 'Сообщение…'}
          autoComplete="off"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div ref={pickerRef} className={styles.emoji} onKeyDown={handlePickerKey}>
          <button type="button" ref={toggleRef} className={styles.emojiToggle}
            aria-label="Вставить эмодзи" title="Вставить эмодзи" aria-expanded={pickerOpen}
            aria-controls={pickerOpen ? `${inputId}-emoji` : undefined}
            onClick={() => setPickerOpen(open => !open)}>
            <IconSmile size={23} />
          </button>
          {pickerOpen && (
            <div className={styles.picker} role="group" id={`${inputId}-emoji`} aria-label="Эмодзи">
              {emoji.map(([symbol, label], index) => (
                <button key={symbol} type="button" data-emoji autoFocus={index === 0}
                  aria-label={label} title={label} onClick={() => insertEmoji(symbol)}>
                  {symbol}
                </button>
              ))}
            </div>
          )}
        </div>
        {!canSend && showFilePicker && <VoiceRecorder onSend={onVoice} />}
        {(canSend || !showFilePicker) && <button type="submit" className={styles.send} disabled={!canSend} title="Отправить" aria-label="Отправить">
          <IconSend size={19} />
        </button>}
      </div>
      {!discussion && <p className={styles.hint}>Enter — отправить <span>Shift + Enter — новая строка</span></p>}
    </form>
  );
}
