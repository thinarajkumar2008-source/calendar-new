import {
  DominantColor,
  DynamicCalendarTheme,
  MonthCustomization,
  ThemeId,
} from '../types/calendar';

export const DEFAULT_STUDIO_THEME: DynamicCalendarTheme = {
  id: 'travel',
  label: 'CALENDRA CLASSIC',
  matBg: '#F7F8FA',
  matGradient: 'linear-gradient(180deg, #F8FAFC 0%, #F1F4F8 100%)',
  cardBorderColor: '#DCE3EE',
  cardBorderStyle: 'solid',
  cardShadow: '0 24px 60px -20px rgba(11, 21, 40, 0.22)',
  titleColor: '#0B1528',
  titleFontClass: 'font-script',
  yearColor: '#1D4ED8',
  yearTracking: '0.16em',
  weekdayHeaderColor: '#64748B',
  saturdayColor: '#1D4ED8',
  sundayColor: '#C8A24D',
  stripBg: '#FFFFFF',
  stripBorder: '#CBD5E1',
  dateNumberColor: '#0B1528',
  dateBoxTint: 'transparent',
  weekendBoxTint: 'rgba(29, 78, 216, 0.04)',
  dividerColor: '#C8A24D',
  accentPrimary: '#1D4ED8',
  accentSecondary: '#C8A24D',
  motif: 'sun',
  decorationStyle: 'travel-horizon',
  tagline: 'Every month has its own story.',
  taglineColor: '#334155',
  headerWashTop: 'rgba(255, 255, 255, 0.85)',
  headerWashMid: 'rgba(255, 255, 255, 0.48)',
};

const BASE_THEME_CONFIGS: Record<ThemeId, DynamicCalendarTheme> = {
  family: {
    id: 'family',
    label: 'FAMILY',
    matBg: '#F9F4EC',
    matGradient:
      'linear-gradient(180deg, #FDFBF7 0%, #F7F1E7 62%, #EFE6D8 100%)',
    cardBorderColor: '#C8A24D',
    cardBorderStyle: 'solid',
    cardShadow: '0 24px 56px -18px rgba(11, 21, 40, 0.22)',
    titleColor: '#0B1528',
    titleFontClass: 'font-script',
    yearColor: '#9A782A',
    yearTracking: '0.18em',
    weekdayHeaderColor: '#5D554B',
    saturdayColor: '#1D4ED8',
    sundayColor: '#B35D3E',
    stripBg: '#FFFFFF',
    stripBorder: '#CEC1AE',
    dateNumberColor: '#1A2433',
    dateBoxTint: 'rgba(200, 162, 77, 0.04)',
    weekendBoxTint: 'rgba(179, 93, 62, 0.08)',
    dividerColor: '#C8A24D',
    accentPrimary: '#1D4ED8',
    accentSecondary: '#C8A24D',
    motif: 'heart',
    decorationStyle: 'family-hearts',
    tagline: 'Together is our favorite place to be.',
    taglineColor: '#3E352D',
    headerWashTop: 'rgba(253, 250, 245, 0.88)',
    headerWashMid: 'rgba(253, 250, 245, 0.50)',
  },
  'beach-summer': {
    id: 'beach-summer',
    label: 'BEACH / SUMMER',
    matBg: '#F7F0DF',
    matGradient:
      'linear-gradient(180deg, #E8F5F7 0%, #F7F0DF 55%, #EFE4C8 100%)',
    cardBorderColor: '#8FBAC4',
    cardBorderStyle: 'solid',
    cardShadow: '0 26px 56px -18px rgba(27, 110, 128, 0.28)',
    titleColor: '#1E6E82',
    titleFontClass: 'font-script',
    yearColor: '#2B8A9E',
    yearTracking: '0.18em',
    weekdayHeaderColor: '#4A727D',
    saturdayColor: '#1E7A8F',
    sundayColor: '#C45B3E',
    stripBg: '#FCF8EE',
    stripBorder: '#A9C2C6',
    dateNumberColor: '#163540',
    dateBoxTint: 'rgba(43, 138, 158, 0.03)',
    weekendBoxTint: 'rgba(43, 138, 158, 0.10)',
    dividerColor: '#69A0AC',
    accentPrimary: '#1E7A8F',
    accentSecondary: '#D8B47A',
    motif: 'shell',
    decorationStyle: 'coastal-shells',
    tagline: 'Sunshine. Salty Air. Summer Everywhere.',
    taglineColor: '#23505C',
    headerWashTop: 'rgba(248, 253, 254, 0.86)',
    headerWashMid: 'rgba(248, 253, 254, 0.50)',
  },
  christmas: {
    id: 'christmas',
    label: 'CHRISTMAS',
    matBg: '#F7EFE8',
    matGradient:
      'linear-gradient(180deg, #FDF8F3 0%, #F4E9E2 60%, #EADBD2 100%)',
    cardBorderColor: '#B5383E',
    cardBorderStyle: 'double',
    cardShadow: '0 26px 58px -18px rgba(139, 30, 43, 0.30)',
    titleColor: '#8B1E2B',
    titleFontClass: 'font-script',
    yearColor: '#1E543B',
    yearTracking: '0.2em',
    weekdayHeaderColor: '#5B4540',
    saturdayColor: '#1E543B',
    sundayColor: '#A12632',
    stripBg: '#FFFBF7',
    stripBorder: '#C8A24D',
    dateNumberColor: '#2C1D1B',
    dateBoxTint: 'rgba(200, 162, 77, 0.05)',
    weekendBoxTint: 'rgba(139, 30, 43, 0.08)',
    dividerColor: '#C8A24D',
    accentPrimary: '#9E2330',
    accentSecondary: '#1E543B',
    motif: 'snowflake',
    decorationStyle: 'christmas-snowflakes',
    tagline: 'Magic, Joy and Christmas Memories.',
    taglineColor: '#4A2426',
    headerWashTop: 'rgba(255, 250, 244, 0.88)',
    headerWashMid: 'rgba(255, 246, 238, 0.52)',
  },
  floral: {
    id: 'floral',
    label: 'FLORAL',
    matBg: '#FBF3F5',
    matGradient:
      'linear-gradient(180deg, #FFF9FA 0%, #F8ECF0 62%, #F1DFE6 100%)',
    cardBorderColor: '#CFA3B2',
    cardBorderStyle: 'solid',
    cardShadow: '0 24px 56px -18px rgba(157, 69, 96, 0.24)',
    titleColor: '#9D4560',
    titleFontClass: 'font-script',
    yearColor: '#567860',
    yearTracking: '0.18em',
    weekdayHeaderColor: '#7A5B67',
    saturdayColor: '#4E725A',
    sundayColor: '#AD4767',
    stripBg: '#FFFDFE',
    stripBorder: '#D5B5C0',
    dateNumberColor: '#3A2830',
    dateBoxTint: 'rgba(207, 163, 178, 0.05)',
    weekendBoxTint: 'rgba(157, 69, 96, 0.09)',
    dividerColor: '#BE899B',
    accentPrimary: '#9D4560',
    accentSecondary: '#567860',
    motif: 'leaf',
    decorationStyle: 'floral-petals',
    tagline: 'Petals in bloom. Soft morning grace.',
    taglineColor: '#5C3A48',
    headerWashTop: 'rgba(255, 250, 252, 0.88)',
    headerWashMid: 'rgba(255, 247, 250, 0.50)',
  },
  birthday: {
    id: 'birthday',
    label: 'BIRTHDAY',
    matBg: '#FBF6EA',
    matGradient:
      'linear-gradient(180deg, #EFF5FF 0%, #FBF6EA 60%, #F5EACF 100%)',
    cardBorderColor: '#D4AF37',
    cardBorderStyle: 'double',
    cardShadow: '0 26px 56px -18px rgba(29, 78, 216, 0.26)',
    titleColor: '#1D4ED8',
    titleFontClass: 'font-serif',
    yearColor: '#B38620',
    yearTracking: '0.22em',
    weekdayHeaderColor: '#4A5878',
    saturdayColor: '#1D4ED8',
    sundayColor: '#C27A14',
    stripBg: '#FFFFFF',
    stripBorder: '#D4B662',
    dateNumberColor: '#0B1528',
    dateBoxTint: 'rgba(212, 175, 55, 0.05)',
    weekendBoxTint: 'rgba(29, 78, 216, 0.08)',
    dividerColor: '#D4AF37',
    accentPrimary: '#1D4ED8',
    accentSecondary: '#D4AF37',
    motif: 'cake',
    decorationStyle: 'birthday-balloons',
    tagline: 'Make a wish. Celebrate every moment.',
    taglineColor: '#1D3366',
    headerWashTop: 'rgba(255, 253, 247, 0.88)',
    headerWashMid: 'rgba(244, 248, 255, 0.50)',
  },
  nature: {
    id: 'nature',
    label: 'NATURE',
    matBg: '#F0F5F0',
    matGradient:
      'linear-gradient(180deg, #F6FAF6 0%, #E9F1EA 62%, #DDE8DF 100%)',
    cardBorderColor: '#8DAE96',
    cardBorderStyle: 'solid',
    cardShadow: '0 24px 56px -18px rgba(31, 81, 63, 0.24)',
    titleColor: '#1F513F',
    titleFontClass: 'font-script',
    yearColor: '#3B6E59',
    yearTracking: '0.16em',
    weekdayHeaderColor: '#4E6A5C',
    saturdayColor: '#1F513F',
    sundayColor: '#A66324',
    stripBg: '#FAFDF9',
    stripBorder: '#A6C0AE',
    dateNumberColor: '#163026',
    dateBoxTint: 'rgba(59, 110, 89, 0.04)',
    weekendBoxTint: 'rgba(31, 81, 63, 0.09)',
    dividerColor: '#6F9882',
    accentPrimary: '#1F513F',
    accentSecondary: '#A66324',
    motif: 'leaf',
    decorationStyle: 'nature-leaves',
    tagline: 'Find Beauty in Every Little Moment.',
    taglineColor: '#244A3B',
    headerWashTop: 'rgba(247, 252, 248, 0.86)',
    headerWashMid: 'rgba(247, 252, 248, 0.48)',
  },
  travel: {
    id: 'travel',
    label: 'TRAVEL',
    matBg: '#F4F1EB',
    matGradient:
      'linear-gradient(180deg, #F7F5F0 0%, #EEEAE1 65%, #E4DDD0 100%)',
    cardBorderColor: '#A8B3C4',
    cardBorderStyle: 'solid',
    cardShadow: '0 24px 56px -18px rgba(11, 21, 40, 0.24)',
    titleColor: '#0B1528',
    titleFontClass: 'font-serif',
    yearColor: '#1D4ED8',
    yearTracking: '0.22em',
    weekdayHeaderColor: '#566275',
    saturdayColor: '#1D4ED8',
    sundayColor: '#B45309',
    stripBg: '#FFFFFF',
    stripBorder: '#B9C0CC',
    dateNumberColor: '#0B1528',
    dateBoxTint: 'rgba(11, 21, 40, 0.02)',
    weekendBoxTint: 'rgba(180, 83, 9, 0.07)',
    dividerColor: '#C8A24D',
    accentPrimary: '#0B1528',
    accentSecondary: '#C8A24D',
    motif: 'compass',
    decorationStyle: 'travel-horizon',
    tagline: 'Collect Moments, Not Things.',
    taglineColor: '#2C3A52',
    headerWashTop: 'rgba(252, 250, 246, 0.88)',
    headerWashMid: 'rgba(252, 250, 246, 0.48)',
  },
  winter: {
    id: 'winter',
    label: 'WINTER',
    matBg: '#EEF2F8',
    matGradient:
      'linear-gradient(180deg, #F7FAFF 0%, #E7EEF7 65%, #D9E4F2 100%)',
    cardBorderColor: '#98AECB',
    cardBorderStyle: 'solid',
    cardShadow: '0 24px 56px -18px rgba(11, 21, 40, 0.25)',
    titleColor: '#0B1528',
    titleFontClass: 'font-script',
    yearColor: '#2563EB',
    yearTracking: '0.2em',
    weekdayHeaderColor: '#4E627F',
    saturdayColor: '#1D4ED8',
    sundayColor: '#64748B',
    stripBg: '#FFFFFF',
    stripBorder: '#B8C8DF',
    dateNumberColor: '#0F1F3A',
    dateBoxTint: 'rgba(37, 99, 235, 0.03)',
    weekendBoxTint: 'rgba(37, 99, 235, 0.08)',
    dividerColor: '#7C9AC2',
    accentPrimary: '#1D4ED8',
    accentSecondary: '#98AECB',
    motif: 'snowflake',
    decorationStyle: 'winter-frost',
    tagline: 'Quiet snowfall. Crisp evening glow.',
    taglineColor: '#223656',
    headerWashTop: 'rgba(248, 251, 255, 0.88)',
    headerWashMid: 'rgba(248, 251, 255, 0.50)',
  },
  autumn: {
    id: 'autumn',
    label: 'AUTUMN',
    matBg: '#F8EFE5',
    matGradient:
      'linear-gradient(180deg, #FCF7F1 0%, #F3E5D4 62%, #E8D2BA 100%)',
    cardBorderColor: '#C9966B',
    cardBorderStyle: 'solid',
    cardShadow: '0 24px 56px -18px rgba(140, 63, 25, 0.26)',
    titleColor: '#8C3F19',
    titleFontClass: 'font-script',
    yearColor: '#B56B2A',
    yearTracking: '0.18em',
    weekdayHeaderColor: '#6B4E3C',
    saturdayColor: '#1E543B',
    sundayColor: '#A8481A',
    stripBg: '#FFFBF6',
    stripBorder: '#D2B496',
    dateNumberColor: '#362116',
    dateBoxTint: 'rgba(181, 107, 42, 0.05)',
    weekendBoxTint: 'rgba(140, 63, 25, 0.09)',
    dividerColor: '#C8925A',
    accentPrimary: '#8C3F19',
    accentSecondary: '#C8A24D',
    motif: 'leaf',
    decorationStyle: 'autumn-leaves',
    tagline: 'Golden leaves. Quiet reflections.',
    taglineColor: '#4F2E1A',
    headerWashTop: 'rgba(255, 250, 244, 0.88)',
    headerWashMid: 'rgba(255, 247, 238, 0.50)',
  },
};

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Generates a cohesive DynamicCalendarTheme from a reusable preset config,
 * subtly harmonizing the accent border with extracted photograph colors when
 * contrast allows (e.g. Floral picking up extracted petal tones).
 */
export function buildDynamicTheme(
  themeId: ThemeId,
  dominantColors?: DominantColor[]
): DynamicCalendarTheme {
  const base = { ...BASE_THEME_CONFIGS[themeId] };

  if (themeId === 'floral' && dominantColors && dominantColors.length > 0) {
    // Use a mid-tone extracted color for subtle floral accent harmony if legible
    const midAccent = dominantColors.find((c) => {
      const lum = hexLuminance(c.hex);
      return lum >= 0.22 && lum <= 0.62;
    });
    if (midAccent) {
      base.accentPrimary = midAccent.hex;
      base.cardBorderColor = midAccent.hex;
    }
  }

  return base;
}

export function getDynamicThemeById(themeId: ThemeId): DynamicCalendarTheme {
  return BASE_THEME_CONFIGS[themeId];
}

/**
 * Resolves the final effective DynamicCalendarTheme for a single YYYY-MM month
 * by layering independent MonthCustomization overrides on top of the base/detected theme.
 */
export function resolveMonthTheme(
  baseThemeId: ThemeId | undefined,
  dominantColors: DominantColor[] | undefined,
  customization: MonthCustomization | undefined
): DynamicCalendarTheme | null {
  const effectiveThemeId = customization?.themeId ?? baseThemeId;
  if (!effectiveThemeId && !customization?.customColors && !customization?.titleFont && !customization?.customSubtitle) {
    return null;
  }

  const resolved: DynamicCalendarTheme = effectiveThemeId
    ? buildDynamicTheme(effectiveThemeId, dominantColors)
    : { ...DEFAULT_STUDIO_THEME };

  if (customization?.customColors) {
    const { titleColor, accentPrimary, accentSecondary, matBg } = customization.customColors;
    if (titleColor) resolved.titleColor = titleColor;
    if (accentPrimary) {
      resolved.accentPrimary = accentPrimary;
      resolved.cardBorderColor = accentPrimary;
      resolved.saturdayColor = accentPrimary;
      resolved.yearColor = accentPrimary;
    }
    if (accentSecondary) {
      resolved.accentSecondary = accentSecondary;
      resolved.sundayColor = accentSecondary;
      resolved.dividerColor = accentSecondary;
    }
    if (matBg) {
      resolved.matBg = matBg;
      resolved.matGradient = `linear-gradient(180deg, ${matBg} 0%, ${matBg} 100%)`;
    }
  }

  if (customization?.titleFont) {
    resolved.titleFontClass = customization.titleFont;
  }

  if (customization?.customSubtitle !== undefined) {
    resolved.tagline = customization.customSubtitle;
  }

  return resolved;
}
