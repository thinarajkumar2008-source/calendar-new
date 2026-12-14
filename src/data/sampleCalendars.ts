import { MonthOption, SampleCalendarData } from '../types/calendar';
import { generateMonthCalendar } from '../utils/calendarGenerator';

export const AVAILABLE_YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030] as const;

export const MIN_SUPPORTED_YEAR = 1900;
export const MAX_SUPPORTED_YEAR = 2100;

export const MONTHS: MonthOption[] = [
  { index: 0, name: 'January', short: 'JAN', season: 'Winter', defaultTagline: 'Quiet mornings. Fresh beginnings.' },
  { index: 1, name: 'February', short: 'FEB', season: 'Winter', defaultTagline: 'Warm light. Cherished moments.' },
  { index: 2, name: 'March', short: 'MAR', season: 'Spring', defaultTagline: 'Still waters. Awakening woods.' },
  { index: 3, name: 'April', short: 'APR', season: 'Spring', defaultTagline: 'Soft blossoms. Gentle skies.' },
  { index: 4, name: 'May', short: 'MAY', season: 'Spring', defaultTagline: 'Golden sun. Open trails.' },
  { index: 5, name: 'June', short: 'JUN', season: 'Summer', defaultTagline: 'Sunshine. Salty air. Summer everywhere.' },
  { index: 6, name: 'July', short: 'JUL', season: 'Summer', defaultTagline: 'Endless horizons. Evening glow.' },
  { index: 7, name: 'August', short: 'AUG', season: 'Summer', defaultTagline: 'Warm breezes. Slow afternoons.' },
  { index: 8, name: 'September', short: 'SEP', season: 'Autumn', defaultTagline: 'Crisp air. Amber horizons.' },
  { index: 9, name: 'October', short: 'OCT', season: 'Autumn', defaultTagline: 'Golden leaves. Quiet reflections.' },
  { index: 10, name: 'November', short: 'NOV', season: 'Autumn', defaultTagline: 'Fireside stories. Grateful hearts.' },
  { index: 11, name: 'December', short: 'DEC', season: 'Winter', defaultTagline: 'Snowfall. Warm lights. Home together.' },
];

const june2026 = generateMonthCalendar(2026, 5);
const march2026 = generateMonthCalendar(2026, 2);
const december2026 = generateMonthCalendar(2026, 11);

export const SAMPLE_CALENDARS: SampleCalendarData[] = [
  {
    id: 'beach-june-2026',
    month: june2026.name,
    monthIndex: june2026.monthIndex,
    year: june2026.year,
    tagline: 'Sunshine. Salty air. Summer everywhere.',
    category: 'Coastal',
    imageUrl: '/samples/beach-june.jpg',
    motif: 'shell',
    daysInMonth: june2026.daysInMonth,
    firstDayMonIndex: june2026.firstDayMonIndex,
    palette: {
      titleColor: '#2B7A8B',
      yearColor: '#3B8294',
      taglineColor: '#2A4E5A',
      matBg: '#F8F2E4',
      stripBg: '#FAF6EC',
      stripBorder: '#B9AE95',
      weekdayColor: '#1E293B',
      saturdayColor: '#2B7A8B',
      sundayColor: '#C2593F',
      dividerColor: '#7EA5AE',
    },
  },
  {
    id: 'forest-march-2026',
    month: march2026.name,
    monthIndex: march2026.monthIndex,
    year: march2026.year,
    tagline: 'Still waters. Awakening woods.',
    category: 'Nature',
    imageUrl: '/samples/forest-march.jpg',
    motif: 'leaf',
    daysInMonth: march2026.daysInMonth,
    firstDayMonIndex: march2026.firstDayMonIndex,
    palette: {
      titleColor: '#1F513F',
      yearColor: '#3A6B58',
      taglineColor: '#234237',
      matBg: '#F3F6F2',
      stripBg: '#FAFDF9',
      stripBorder: '#B5C4B8',
      weekdayColor: '#13223E',
      saturdayColor: '#1D4ED8',
      sundayColor: '#B45309',
      dividerColor: '#739586',
    },
  },
  {
    id: 'alpine-december-2026',
    month: december2026.name,
    monthIndex: december2026.monthIndex,
    year: december2026.year,
    tagline: 'Snowfall. Warm lights. Home together.',
    category: 'Winter',
    imageUrl: '/samples/alpine-december.jpg',
    motif: 'snowflake',
    daysInMonth: december2026.daysInMonth,
    firstDayMonIndex: december2026.firstDayMonIndex,
    palette: {
      titleColor: '#0B1528',
      yearColor: '#1D4ED8',
      taglineColor: '#253652',
      matBg: '#F4F6FA',
      stripBg: '#FFFFFF',
      stripBorder: '#CBD5E1',
      weekdayColor: '#0B1528',
      saturdayColor: '#1D4ED8',
      sundayColor: '#C8A24D',
      dividerColor: '#94A3B8',
    },
  },
];

export const DEFAULT_CREATE_PREVIEW_PALETTE = {
  titleColor: '#0B1528',
  yearColor: '#1D4ED8',
  taglineColor: '#334155',
  matBg: '#F7F8FA',
  stripBg: '#FFFFFF',
  stripBorder: '#CBD5E1',
  weekdayColor: '#0B1528',
  saturdayColor: '#1D4ED8',
  sundayColor: '#C8A24D',
  dividerColor: '#C8A24D',
};
