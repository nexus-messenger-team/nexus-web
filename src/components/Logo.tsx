import { brand } from '../config/brand';
import styles from './Logo.module.css';

/** Знак Nexus: буква N из двух соединённых узлов на синей плитке. */
export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="9" fill="var(--color-brand)" />
      <path
        d="M13 27V13l14 14V13"
        fill="none"
        stroke="#fff"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13" cy="27" r="3.4" fill="#fff" />
      <circle cx="27" cy="13" r="3.4" fill="#fff" />
    </svg>
  );
}

/** Знак, название и подпись партнёра из config/brand.ts. */
export function Logo({ showMark = true }: { showMark?: boolean }) {
  const { partner } = brand;

  return (
    <div className={styles.logo}>
      {showMark && <LogoMark />}
      <div className={styles.text}>
        <span className={styles.name}>{brand.name}</span>
        {partner && (
          <span className={styles.partner}>
            {partner.logoSrc && <img className={styles.partnerLogo} src={partner.logoSrc} alt="" />}
            <span>{partner.label}</span>
          </span>
        )}
      </div>
    </div>
  );
}
