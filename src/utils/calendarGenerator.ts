export interface GeneratedDay {
  dayNumber: number;
  weekdayIndexMonFirst: number; // 0 = MON, ..., 6 = SUN
  weekdayShort: string;
  isSaturday: boolean;
  isSunday: boolean;
}

export interface GeneratedMonth {
  year: number;
  monthIndex: number; // 0-11
  name: string;
  shortName: string;
  season: string;
  defaultTagline: string;
  daysInMonth: number;
  firstDayMonIndex: number; // 0 = MON, ..., 6 = SUN
  isLeapMonth: boolean;
  days: GeneratedDay[];
  /** Leading empty cells (null) + GeneratedDay entries for a 7-column Mon-Sun grid */
  calendarCells: (GeneratedDay | null)[];
}

export interface GeneratedYearCalendar {
  year: number;
  isLeapYear: boolean;
  totalDays: number;
  months: GeneratedMonth[];
}

export const WEEKDAY_HEADERS_MON_FIRST = [
  'MON',
  'TUE',
  'WED',
  'THU',
  'FRI',
  'SAT',
  'SUN',
] as const;

const MONTH_META = [
  { name: 'January', shortName: 'JAN', season: 'Winter', defaultTagline: 'Quiet mornings. Fresh beginnings.' },
  { name: 'February', shortName: 'FEB', season: 'Winter', defaultTagline: 'Warm light. Cherished moments.' },
  { name: 'March', shortName: 'MAR', season: 'Spring', defaultTagline: 'Still waters. Awakening woods.' },
  { name: 'April', shortName: 'APR', season: 'Spring', defaultTagline: 'Soft blossoms. Gentle skies.' },
  { name: 'May', shortName: 'MAY', season: 'Spring', defaultTagline: 'Golden sun. Open trails.' },
  { name: 'June', shortName: 'JUN', season: 'Summer', defaultTagline: 'Sunshine. Salty air. Summer everywhere.' },
  { name: 'July', shortName: 'JUL', season: 'Summer', defaultTagline: 'Endless horizons. Evening glow.' },
  { name: 'August', shortName: 'AUG', season: 'Summer', defaultTagline: 'Warm breezes. Slow afternoons.' },
  { name: 'September', shortName: 'SEP', season: 'Autumn', defaultTagline: 'Crisp air. Amber horizons.' },
  { name: 'October', shortName: 'OCT', season: 'Autumn', defaultTagline: 'Golden leaves. Quiet reflections.' },
  { name: 'November', shortName: 'NOV', season: 'Autumn', defaultTagline: 'Fireside stories. Grateful hearts.' },
  { name: 'December', shortName: 'DEC', season: 'Winter', defaultTagline: 'Snowfall. Warm lights. Home together.' },
] as const;

/**
 * Determines whether a given calendar year is a leap year using the Date API.
 */
export function isLeapYear(year: number): boolean {
  return new Date(year, 1, 29).getMonth() === 1;
}

/**
 * Converts JS Date.getDay() (0 = Sun ... 6 = Sat) to Monday-first index (0 = Mon ... 6 = Sun).
 */
export function toMonFirstWeekday(jsDay: number): number {
  return (jsDay + 6) % 7;
}

/**
 * Generates a single month's dates, weekday alignment, and 7-column grid cells dynamically.
 */
export function generateMonthCalendar(year: number, monthIndex: number): GeneratedMonth {
  const meta = MONTH_META[monthIndex];
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstDayMonIndex = toMonFirstWeekday(new Date(year, monthIndex, 1).getDay());

  const days: GeneratedDay[] = Array.from({ length: daysInMonth }, (_, idx) => {
    const dayNumber = idx + 1;
    const weekdayIndexMonFirst = (firstDayMonIndex + idx) % 7;
    return {
      dayNumber,
      weekdayIndexMonFirst,
      weekdayShort: WEEKDAY_HEADERS_MON_FIRST[weekdayIndexMonFirst],
      isSaturday: weekdayIndexMonFirst === 5,
      isSunday: weekdayIndexMonFirst === 6,
    };
  });

  const leadingBlanks: null[] = Array.from({ length: firstDayMonIndex }, () => null);
  const calendarCells: (GeneratedDay | null)[] = [...leadingBlanks, ...days];

  return {
    year,
    monthIndex,
    name: meta.name,
    shortName: meta.shortName,
    season: meta.season,
    defaultTagline: meta.defaultTagline,
    daysInMonth,
    firstDayMonIndex,
    isLeapMonth: monthIndex === 1 && daysInMonth === 29,
    days,
    calendarCells,
  };
}

/**
 * Generates all 12 months (January to December) dynamically for a given year.
 */
export function generateYearCalendar(year: number): GeneratedYearCalendar {
  const leap = isLeapYear(year);
  const months = Array.from({ length: 12 }, (_, monthIndex) =>
    generateMonthCalendar(year, monthIndex)
  );
  const totalDays = months.reduce((sum, m) => sum + m.daysInMonth, 0);

  return {
    year,
    isLeapYear: leap,
    totalDays,
    months,
  };
}
