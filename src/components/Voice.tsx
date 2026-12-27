import { useEffect, useRef, useState } from 'react';
import type { Voice } from '../types';
import { IconMic, IconPlay } from './icons';
import styles from './Message.module.css';

export function duration(seconds: number) {
  const n = Math.max(0, Math.floor(seconds));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
}

export function VoicePlayer({ voice }: { voice: Voice }) {
  const player = useRef<HTMLAudioElement>(null);
  // Источник у отправленной записи неизменен. Новая копия Blob из IndexedDB не должна сбрасывать проигрыватель.
  const source = useRef(voice);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [length, setLength] = useState(voice.durationSec);
  const [error, setError] = useState('');
  useEffect(() => {
    const audio = player.current!;
    const { blob, url: asset } = source.current;
    const url = blob ? URL.createObjectURL(blob) : asset;
    if (url) audio.src = url;
    return () => { audio.pause(); audio.removeAttribute('src'); if (blob && url) URL.revokeObjectURL(url); };
  }, []);
  async function play() {
    const audio = player.current!;
    if (!audio.paused) { audio.pause(); return; }
    try {
      document.querySelectorAll('audio').forEach(other => { if (other !== audio) other.pause(); });
      await audio.play(); setError('');
    } catch { setError('Не удалось воспроизвести запись'); }
  }
  return <div className={styles.voice}>
    <audio ref={player} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={() => { setPosition(0); setPlaying(false); }}
      onDurationChange={e => { if (Number.isFinite(e.currentTarget.duration)) setLength(e.currentTarget.duration); }}
      onTimeUpdate={e => setPosition(e.currentTarget.currentTime)} />
    <button type="button" className={styles.play} aria-label={playing ? 'Приостановить запись' : 'Воспроизвести голосовое сообщение'}
      onClick={play}>{playing ? 'Ⅱ' : <IconPlay />}</button>
    <label className={styles.timeline}>
      <span className={styles.wave} aria-hidden="true">
        {voice.bars.map((height, i) => <i key={i} className={i / voice.bars.length < position / length ? styles.barPlayed : styles.bar} style={{ height }} />)}
      </span>
      <input type="range" min={0} max={length} step={0.1} value={Math.min(position, length)} aria-label="Позиция воспроизведения"
        onChange={e => { const time = Number(e.target.value); if (player.current?.readyState) player.current.currentTime = time; setPosition(time); }} />
    </label>
    <span className={styles.duration}>{duration(playing ? position : voice.durationSec)}</span>
    {error && <small role="alert">{error}</small>}
  </div>;
}

async function waveform(blob: Blob): Promise<number[]> {
  let decoder: AudioContext | undefined;
  try {
    decoder = new AudioContext();
    const buffer = await decoder.decodeAudioData(await blob.arrayBuffer());
    const samples = buffer.getChannelData(0);
    const peaks = Array.from({ length: 36 }, (_, i) => {
      const from = Math.floor(i * samples.length / 36);
      const to = Math.floor((i + 1) * samples.length / 36);
      let peak = 0;
      for (let n = from; n < to; n += Math.max(1, Math.floor((to - from) / 160))) peak = Math.max(peak, Math.abs(samples[n]));
      return peak;
    });
    const max = Math.max(.01, ...peaks);
    return peaks.map(peak => Math.round(3 + 22 * peak / max));
  } catch { return []; }
  finally { if (decoder) void decoder.close().catch(() => {}); }
}

export function VoiceRecorder({ onSend }: { onSend: (voice: Voice) => Promise<boolean> }) {
  const [state, setState] = useState<'idle' | 'asking' | 'recording' | 'preview' | 'sending'>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [clip, setClip] = useState<Voice>();
  const [error, setError] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);
  const generation = useRef(0);
  const started = useRef(0);
  function stopCapture() {
    generation.current++;
    const capture = recorder.current;
    if (capture?.state === 'recording') capture.stop();
    capture?.stream.getTracks().forEach(track => track.stop());
    recorder.current = null;
  }
  useEffect(() => () => stopCapture(), []);
  useEffect(() => {
    if (state !== 'recording') return;
    const timer = window.setInterval(() => setElapsed((Date.now() - started.current) / 1000), 250);
    return () => window.clearInterval(timer);
  }, [state]);

  async function start() {
    const token = ++generation.current;
    let stream: MediaStream | undefined;
    setError(''); setState('asking');
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (token !== generation.current) { stream.getTracks().forEach(track => track.stop()); return; }
      const capture = new MediaRecorder(stream);
      recorder.current = capture;
      const parts: Blob[] = [];
      capture.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      capture.onerror = () => {
        stopCapture(); setState('idle'); setError('Запись прервалась. Попробуй ещё раз.');
      };
      capture.onstop = async () => {
        capture.stream.getTracks().forEach(track => track.stop());
        if (token !== generation.current) return;
        recorder.current = null;
        if (!parts.length) { setState('idle'); setError('Микрофон не записал звук.'); return; }
        const blob = new Blob(parts, { type: capture.mimeType || parts[0].type });
        const durationSec = Math.max(1, Math.round((Date.now() - started.current) / 1000));
        const bars = await waveform(blob);
        if (token !== generation.current) return;
        setClip({ blob, durationSec, bars });
        setState('preview');
      };
      started.current = Date.now(); setElapsed(0); capture.start(); setState('recording');
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      if (token === generation.current) { setState('idle'); setError('Микрофон недоступен. Проверь разрешение в браузере.'); }
    }
  }
  if (state === 'idle') return <>{error && <small role="alert">{error}</small>}
    <button type="button" className={styles.mic} aria-label="Записать голосовое сообщение" title="Записать голосовое сообщение"
      onClick={start}><IconMic /></button></>;
  return <div role="group" aria-label="Запись голосового" className={styles.capture}>
    {state === 'asking' && <span>Доступ к микрофону…</span>}
    {state === 'recording' && <button type="button" onClick={() => recorder.current?.stop()}>■ Стоп · {duration(elapsed)}</button>}
    {clip && <VoicePlayer voice={clip} />}
    <button type="button" disabled={state === 'sending'} onClick={() => { stopCapture(); setClip(undefined); setState('idle'); }}>Отмена</button>
    {clip && <button type="button" disabled={state === 'sending'} onClick={async () => {
      setState('sending'); if (await onSend(clip)) { setClip(undefined); setState('idle'); } else setState('preview');
    }}>Отправить запись</button>}
  </div>;
}
