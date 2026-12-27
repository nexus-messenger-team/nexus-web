import type { ReactNode, SVGProps } from 'react';
import type { ReactionKind } from '../types';

// Все иконки приложения. Декоративные: подпись для скринридера
// задаётся на кнопке, внутри которой иконка стоит.

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function StrokeIcon({ size = 20, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function IconBell(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </StrokeIcon>
  );
}

export function IconChats(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M6 4h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-4 4v-4H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
    </StrokeIcon>
  );
}

export function IconLaunch(props: IconProps) {
  return <StrokeIcon {...props}>
    <path d="M8 13c2-5 5-9 12-10 0 7-4 11-9 13l-3-3Z M8 12l-4 1 2-5 4-1m2 9-1 4 5-2 1-4M7 16l-3 4"/>
    <circle cx="15" cy="8" r="1.5"/>
  </StrokeIcon>;
}

export function IconNews(props: IconProps) {
  return <StrokeIcon {...props}>
    <path d="M4 10h4l11-5v14l-11-5H4v-4Zm3 4 2 6h3l-2-5"/>
  </StrokeIcon>;
}

export function IconCode(props: IconProps) {
  return <StrokeIcon {...props}><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-3 20"/></StrokeIcon>;
}

export function IconLayers(props: IconProps) {
  return <StrokeIcon {...props}><path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5m-18 5 9 5 9-5"/></StrokeIcon>;
}

export function IconMail(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </StrokeIcon>
  );
}

export function IconSun(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </StrokeIcon>
  );
}

export function IconMoon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />
    </StrokeIcon>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </StrokeIcon>
  );
}

export function IconSettings(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </StrokeIcon>
  );
}

export function IconHash(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M10 4 7 20M17 4l-3 16M4.5 9h15M3.5 15h15" />
    </StrokeIcon>
  );
}

export function IconPaperclip(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m15.5 8.5-6.4 6.4a2 2 0 0 0 2.8 2.8l7.5-7.5a3.5 3.5 0 0 0-5-5l-8 8a5 5 0 0 0 7.1 7.1l6.4-6.4" />
    </StrokeIcon>
  );
}

export function IconStar(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8-5.3-2.9-5.3 2.9 1.1-5.8-4.3-4.1 5.9-.8L12 3.5z" />
    </StrokeIcon>
  );
}

export function IconUsers(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="9" cy="9" r="3.5" />
      <path d="M3 20a6 6 0 0 1 12 0" />
      <path d="M16 6a3 3 0 0 1 0 6M18 14.5a5.5 5.5 0 0 1 3 5.5" />
    </StrokeIcon>
  );
}

export function IconSmile(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14a4.2 4.2 0 0 0 7 0M9 10h.01M15 10h.01" />
    </StrokeIcon>
  );
}

export function IconMic(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4" />
    </StrokeIcon>
  );
}

export function IconSend(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2} {...props}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </StrokeIcon>
  );
}

export function IconBack(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2} {...props}>
      <path d="M15 5l-7 7 7 7" />
    </StrokeIcon>
  );
}

export function IconPlay({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5z" />
    </svg>
  );
}

/** Название реакции для подписи кнопки. */
export const reactionLabels: Record<ReactionKind, string> = {
  like: 'Нравится',
  done: 'Готово',
  fire: 'Огонь',
  heart: 'Сердце',
  eyes: 'Смотрю',
  star: 'Звезда',
};

export function ReactionIcon({ kind, size = 16 }: { kind: ReactionKind; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true } as const;

  switch (kind) {
    case 'like':
      return (
        <svg {...common} fill="#F2B01E" stroke="#B87A00" strokeWidth={1.2} strokeLinejoin="round">
          <path d="M7 10v10H4V10h3z" />
          <path d="M7 10l4-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2.3l-1.2 6a2 2 0 0 1-2 1.7H7V10z" />
        </svg>
      );
    case 'done':
      return (
        <svg
          {...common}
          fill="none"
          stroke="#147A4B"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
    case 'fire':
      return (
        <svg {...common} fill="#E8590C">
          <path d="M12 2c1 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-1.8.7-3 1.8-4.2.4 1.3 1 2 1.9 2.4C10.4 8 11.4 5 12 2z" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common} fill="#D6336C">
          <path d="M12 20.5s-8-4.9-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 6.1-8 11-8 11z" />
        </svg>
      );
    case 'eyes':
      return (
        <svg
          {...common}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" />
          <circle cx="12" cy="12" r="2.6" />
        </svg>
      );
    case 'star':
      return (
        <svg {...common} fill="#E8A20C">
          <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6L3.2 9.4l6.1-.8L12 3z" />
        </svg>
      );
  }
}

export function IconLock(props: IconProps) {
  return <StrokeIcon {...props}>
    <rect x="4.5" y="10" width="15" height="11" rx="3" />
    <path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.5v2" />
  </StrokeIcon>;
}

export function IconEye({ hidden, ...props }: IconProps & { hidden: boolean }) {
  return <StrokeIcon {...props}>
    {hidden ? <path d="m3 3 18 18M10.5 5.2 12 5c5.8 0 9 5 10 7a19 19 0 0 1-3.1 4.1M6.3 6.6A17.2 17.2 0 0 0 2 12c1 2 4.2 7 10 7 1.8 0 3.2-.4 4.7-1.2M9.8 9.8a3.1 3.1 0 0 0 4.4 4.4" /> :
      <><path d="M2 12c1-2 4.2-7 10-7s9 5 10 7c-1 2-4.2 7-10 7S3 14 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
  </StrokeIcon>;
}

export function IconArrow(props: IconProps) {
  return <StrokeIcon {...props}><path d="M4 12h16m-7-7 7 7-7 7" /></StrokeIcon>;
}

export function IconAtom(props: IconProps) {
  return <StrokeIcon {...props} strokeWidth={1.4}>
    {[0, 60, 120].map(angle => <ellipse key={angle} cx="12" cy="12" rx="10.6" ry="4.2" transform={`rotate(${angle} 12 12)`} />)}
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </StrokeIcon>;
}

export function IconCalendar(props: IconProps) {
  return <StrokeIcon {...props}>
    <rect x="3" y="5" width="18" height="16" rx="4" />
    <path d="M7.5 3v4m9-4v4M3 10h18m-13.5 4H8m4 0h.5m4 0h.2M7.5 17.5H8m4 0h.5" />
  </StrokeIcon>;
}

export function IconCompose(props: IconProps) {
  return <StrokeIcon {...props}>
    <path d="M11 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z" />
  </StrokeIcon>;
}

export function IconFilter(props: IconProps) {
  return <StrokeIcon {...props}>
    <path d="M3 6h10m4 0h4M3 12h4m4 0h10M3 18h10m4 0h4" />
    <circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="15" cy="18" r="2" />
  </StrokeIcon>;
}
