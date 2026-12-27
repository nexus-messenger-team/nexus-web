// Настройки бренда в одном месте.

export interface PartnerBrand {
  /** Подпись под названием Nexus. */
  label: string;
  /**
   * Путь к файлу логотипа партнёра или null, если показывать только подпись.
   * Положите официальный файл с прозрачным фоном в папку
   * frontend/public и укажите путь от корня, например '/partner-logo.svg'.
   */
  logoSrc: string | null;
}

export const brand: { name: string; partner: PartnerBrand | null } = {
  name: 'nexus',
  partner: {
    label: 'НИЯУ МИФИ',
    logoSrc: null,
  },
};
