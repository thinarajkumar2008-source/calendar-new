export type NavPage =
  | 'home'
  | 'explore'
  | 'create'
  | 'my-calendars'
  | 'about'
  | 'login'
  | 'register'
  | 'account';

export interface UserSessionInfo {
  id: string;
  userAgent: string | null;
  expiresAt: string;
  createdAt: string;
  isCurrent: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarColorProfile {
  titleColor: string;
  yearColor: string;
  taglineColor: string;
  matBg: string;
  stripBg: string;
  stripBorder: string;
  weekdayColor: string;
  saturdayColor: string;
  sundayColor: string;
  dividerColor: string;
}

export type ThemeDecorationStyle =
  | 'family-hearts'
  | 'coastal-shells'
  | 'christmas-snowflakes'
  | 'floral-petals'
  | 'birthday-balloons'
  | 'nature-leaves'
  | 'travel-horizon'
  | 'winter-frost'
  | 'autumn-leaves';

export interface DynamicCalendarTheme {
  id: ThemeId;
  label: string;
  /** 1. Outer mat/background gradient */
  matBg: string;
  matGradient: string;
  /** 2. Calendar card frame & shadow */
  cardBorderColor: string;
  cardBorderStyle: 'solid' | 'double';
  cardShadow: string;
  /** 3. Month title typography & color */
  titleColor: string;
  titleFontClass: 'font-script' | 'font-serif';
  /** 4. Year typography */
  yearColor: string;
  yearTracking: string;
  /** 5. Weekday headings */
  weekdayHeaderColor: string;
  saturdayColor: string;
  sundayColor: string;
  /** 6. Date numbers & strip boxes */
  stripBg: string;
  stripBorder: string;
  dateNumberColor: string;
  dateBoxTint: string;
  weekendBoxTint: string;
  /** 7. Dividers & accents */
  dividerColor: string;
  accentPrimary: string;
  accentSecondary: string;
  /** 8. Decorative elements & motif */
  motif: 'shell' | 'leaf' | 'snowflake' | 'sun' | 'cake' | 'compass' | 'heart';
  decorationStyle: ThemeDecorationStyle;
  /** 9. Subtitle & atmosphere washes */
  tagline: string;
  taglineColor: string;
  headerWashTop: string;
  headerWashMid: string;
}

export interface SampleCalendarData {
  id: string;
  month: string;
  monthIndex: number; // 0-11
  year: number;
  tagline: string;
  category: 'Coastal' | 'Nature' | 'Winter' | 'Family';
  imageUrl: string;
  motif: 'shell' | 'leaf' | 'snowflake' | 'sun';
  daysInMonth: number;
  /** 0 = Mon, 1 = Tue, ..., 6 = Sun */
  firstDayMonIndex: number;
  palette: CalendarColorProfile;
}

export interface MonthOption {
  index: number;
  name: string;
  short: string;
  season: string;
  defaultTagline: string;
}

export type ThemeId =
  | 'family'
  | 'beach-summer'
  | 'christmas'
  | 'floral'
  | 'birthday'
  | 'nature'
  | 'travel'
  | 'winter'
  | 'autumn';

export interface DominantColor {
  name: string;
  hex: string;
  percentage: number;
}

export interface ImageAnalysisResult {
  themeId: ThemeId;
  detectedThemeLabel: string;
  source: 'vision-ai' | 'local-fallback';
  confidenceNote: string;
  mainSubject: string;
  background: string;
  objects: string[];
  atmosphere: string;
  dominantColors: DominantColor[];
  analyzedAt: string;
}

export interface MonthPhotoEntry {
  /** Unique identifier in YYYY-MM format (e.g. "2026-06") */
  id: string;
  year: number;
  monthIndex: number;
  /** Currently applied image data URL (may be cropped) */
  imageUrl: string;
  /** Original uncropped image data URL so users can re-crop non-destructively */
  originalImageUrl: string;
  fileName: string;
  mimeType: string;
  appliedAt: string;
  /** Image analysis & detected/selected theme stored independently per month */
  analysis?: ImageAnalysisResult;
  /** Optional user-edited decorative subtitle for this month */
  customSubtitle?: string;
}

export type CalendarBottomLayout = 'ribbon' | 'grid';

export interface CustomColorOverrides {
  titleColor?: string;
  accentPrimary?: string;
  accentSecondary?: string;
  matBg?: string;
}

export interface MonthCustomization {
  /** Unique year-month identifier YYYY-MM (e.g., "2026-01", "2027-01") */
  id: string;
  themeId?: ThemeId;
  customSubtitle?: string;
  customColors?: CustomColorOverrides;
  titleFont?: 'font-script' | 'font-serif';
  showDecorations?: boolean;
  bottomLayout?: CalendarBottomLayout;
}

export interface SavedCalendarRecord {
  id: string;
  title: string;
  year: number;
  monthlyPhotos: Record<string, MonthPhotoEntry>;
  monthlyCustomizations: Record<string, MonthCustomization>;
  createdAt: string;
  updatedAt: string;
}

export interface StagedUpload {
  imageUrl: string;
  originalImageUrl: string;
  fileName: string;
  mimeType: string;
}

