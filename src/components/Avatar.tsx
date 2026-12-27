import type { CSSProperties } from 'react';
import type { Chat, ChatKind } from '../types';
import { IconCode, IconHash, IconLaunch, IconLayers, IconNews, IconUsers } from './icons';
import styles from './Avatar.module.css';

interface AvatarProps {
  initials: string;
  color: string;
  kind?: ChatKind;
  symbol?: Chat['symbol'];
  portrait?: string;
  size?: 'sm' | 'md' | 'lg';
  online?: boolean;
}

const chatIcons = {
  launch: IconLaunch,
  news: IconNews,
  code: IconCode,
  layers: IconLayers,
  channel: IconHash,
  group: IconUsers,
  direct: null,
};

export function Avatar({ initials, color, kind, symbol, portrait, size = 'md', online }: AvatarProps) {
  const style = { '--avatar-color': color } as CSSProperties;
  const iconKey = symbol ?? kind;
  const Icon = iconKey && chatIcons[iconKey];
  let content = Icon ? <Icon size={18} /> : <>{initials}</>;
  if (portrait) content = <img className={styles.portrait} src={portrait} alt="" />;

  return (
    <span className={`${styles.avatar} ${styles[size]}`} style={style} aria-hidden="true">
      {content}
      {online && <span className={styles.online} />}
    </span>
  );
}
