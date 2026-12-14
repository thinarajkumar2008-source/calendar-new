import React from 'react';
import {
  Shell,
  Leaf,
  Snowflake,
  Sun,
  ImagePlus,
  Cake,
  Compass,
  Sparkles,
  Waves,
  Flower2,
  Heart,
} from 'lucide-react';
import {
  CalendarBottomLayout,
  CalendarColorProfile,
  DynamicCalendarTheme,
  ThemeDecorationStyle,
} from '../types/calendar';

interface LandscapeCalendarCardProps {
  month: string;
  year: number;
  tagline: string;
  imageUrl?: string | null;
  motif?: 'shell' | 'leaf' | 'snowflake' | 'sun' | 'cake' | 'compass' | 'heart';
  daysInMonth: number;
  /** Monday-first index of day 1 (0 = MON, ..., 6 = SUN) */
  firstDayMonIndex: number;
  palette: CalendarColorProfile;
  /** Part 5 full dynamic theme overriding all visual elements */
  dynamicTheme?: DynamicCalendarTheme | null;
  /** Part 6 bottom calendar layout: reference horizontal ribbon or classic SUN-SAT grid */
  bottomLayout?: CalendarBottomLayout;
  /** Part 7 per-month toggle for decorative corner elements */
  showDecorations?: boolean;
  compact?: boolean;
  className?: string;
}

const WEEKDAYS_MON_FIRST = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;
const WEEKDAYS_SUN_FIRST = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

const MotifIcon: React.FC<{
  motif: 'shell' | 'leaf' | 'snowflake' | 'sun' | 'cake' | 'compass' | 'heart';
  color: string;
}> = ({ motif, color }) => {
  const props = { className: 'h-3.5 w-3.5 shrink-0', style: { color } };
  switch (motif) {
    case 'shell':
      return <Shell {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'snowflake':
      return <Snowflake {...props} />;
    case 'cake':
      return <Cake {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'sun':
    default:
      return <Sun {...props} />;
  }
};

const ThemeCornerDecorations: React.FC<{
  styleType: ThemeDecorationStyle;
  primary: string;
  secondary: string;
}> = ({ styleType, primary, secondary }) => {
  switch (styleType) {
    case 'family-hearts':
      return (
        <>
          <Heart
            className="pointer-events-none absolute left-3.5 top-3.5 z-10 h-4 w-4 opacity-70"
            style={{ color: secondary }}
            aria-hidden="true"
          />
          <Heart
            className="pointer-events-none absolute right-3.5 top-3.5 z-10 h-4 w-4 opacity-70"
            style={{ color: primary }}
            aria-hidden="true"
          />
        </>
      );
    case 'christmas-snowflakes':
      return (
        <>
          <Snowflake
            className="pointer-events-none absolute left-3.5 top-3.5 z-10 h-5 w-5 opacity-75"
            style={{ color: primary }}
            aria-hidden="true"
          />
          <Snowflake
            className="pointer-events-none absolute right-3.5 top-3.5 z-10 h-5 w-5 opacity-75"
            style={{ color: secondary }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-1.5 left-3.5 h-2 w-2 rounded-full opacity-75"
            style={{ backgroundColor: primary }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-1.5 right-3.5 h-2 w-2 rounded-full opacity-75"
            style={{ backgroundColor: secondary }}
            aria-hidden="true"
          />
        </>
      );
    case 'coastal-shells':
      return (
        <>
          <Shell
            className="pointer-events-none absolute left-3.5 top-3.5 z-10 h-4 w-4 opacity-75"
            style={{ color: primary }}
            aria-hidden="true"
          />
          <Waves
            className="pointer-events-none absolute right-3.5 top-3.5 z-10 h-4 w-4 opacity-75"
            style={{ color: primary }}
            aria-hidden="true"
          />
        </>
      );
    case 'floral-petals':
      return (
        <>
          <Flower2
            className="pointer-events-none absolute left-3.5 top-3.5 z-10 h-5 w-5 opacity-80"
            style={{ color: primary }}
            aria-hidden="true"
          />
          <Flower2
            className="pointer-events-none absolute right-3.5 top-3.5 z-10 h-5 w-5 opacity-80"
            style={{ color: secondary }}
            aria-hidden="true"
          />
        </>
      );
    case 'birthday-balloons':
      return (
        <>
          <div
            className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex items-center gap-1"
            aria-hidden="true"
          >
            <span
              className="h-3.5 w-2.5 rounded-full opacity-85"
              style={{ backgroundColor: primary }}
            />
            <span
              className="mt-1.5 h-3 w-2.5 rounded-full opacity-85"
              style={{ backgroundColor: secondary }}
            />
          </div>
          <Sparkles
            className="pointer-events-none absolute right-3.5 top-3.5 z-10 h-5 w-5 opacity-80"
            style={{ color: secondary }}
            aria-hidden="true"
          />
        </>
      );
    case 'nature-leaves':
    case 'autumn-leaves':
      return (
        <>
          <Leaf
            className="pointer-events-none absolute left-3.5 top-3.5 z-10 h-4 w-4 -rotate-45 opacity-75"
            style={{ color: primary }}
            aria-hidden="true"
          />
          <Leaf
            className="pointer-events-none absolute right-3.5 top-3.5 z-10 h-4 w-4 rotate-45 opacity-75"
            style={{ color: secondary }}
            aria-hidden="true"
          />
        </>
      );
    case 'winter-frost':
      return (
        <>
          <Snowflake
            className="pointer-events-none absolute left-3.5 top-3.5 z-10 h-4 w-4 opacity-65"
            style={{ color: primary }}
            aria-hidden="true"
          />
          <Snowflake
            className="pointer-events-none absolute right-3.5 top-3.5 z-10 h-4 w-4 opacity-65"
            style={{ color: secondary }}
            aria-hidden="true"
          />
        </>
      );
    default:
      return null;
  }
};

/**
 * Final printable panoramic photo-calendar faithful to the uploaded reference image:
 * - Section 1: Large full-bleed landscape photograph header
 * - Section 2: Artistic Month & Year typography integrated over the upper frame
 * - Section 3: Editable decorative subtitle with theme motif divider
 * - Section 4: Complete, accurate bottom calendar (all 28/29/30/31 days, never omitted)
 *   supporting both the signature horizontal ribbon AND classic SUN-SAT 7-column grid.
 */
export const LandscapeCalendarCard: React.FC<LandscapeCalendarCardProps> = ({
  month,
  year,
  tagline,
  imageUrl,
  motif = 'sun',
  daysInMonth,
  firstDayMonIndex,
  palette,
  dynamicTheme = null,
  bottomLayout = 'ribbon',
  showDecorations = true,
  compact = false,
  className = '',
}) => {
  const matBg = dynamicTheme?.matBg ?? palette.matBg;
  const matGradient = dynamicTheme?.matGradient;
  const cardBorderColor = dynamicTheme?.cardBorderColor ?? '#DCE3EE';
  const cardBorderStyle = dynamicTheme?.cardBorderStyle ?? 'solid';
  const cardShadow =
    dynamicTheme?.cardShadow ?? '0 24px 60px -20px rgba(11, 21, 40, 0.22)';
  const titleColor = dynamicTheme?.titleColor ?? palette.titleColor;
  const titleFontClass = dynamicTheme?.titleFontClass ?? 'font-script';
  const yearColor = dynamicTheme?.yearColor ?? palette.yearColor;
  const yearTracking = dynamicTheme?.yearTracking ?? '0.16em';
  const taglineColor = dynamicTheme?.taglineColor ?? palette.taglineColor;
  const dividerColor = dynamicTheme?.dividerColor ?? palette.dividerColor;
  const stripBg = dynamicTheme?.stripBg ?? palette.stripBg;
  const stripBorder = dynamicTheme?.stripBorder ?? palette.stripBorder;
  const weekdayHeaderColor = dynamicTheme?.weekdayHeaderColor ?? '#64748B';
  const dateNumberColor = dynamicTheme?.dateNumberColor ?? palette.weekdayColor;
  const saturdayColor = dynamicTheme?.saturdayColor ?? palette.saturdayColor;
  const sundayColor = dynamicTheme?.sundayColor ?? palette.sundayColor;
  const dateBoxTint = dynamicTheme?.dateBoxTint ?? 'transparent';
  const weekendBoxTint = dynamicTheme?.weekendBoxTint ?? 'transparent';
  const headerWashTop = dynamicTheme?.headerWashTop ?? 'rgba(255,255,255,0.84)';
  const headerWashMid = dynamicTheme?.headerWashMid ?? 'rgba(255,255,255,0.48)';
  const activeMotif = dynamicTheme?.motif ?? motif;

  // All 28, 29, 30, or 31 days (never truncated)
  const days = Array.from({ length: daysInMonth }, (_, idx) => {
    const dayNumber = idx + 1;
    const weekdayMonIdx = (firstDayMonIndex + idx) % 7;
    return {
      dayNumber,
      weekdayLabel: WEEKDAYS_MON_FIRST[weekdayMonIdx],
      isSaturday: weekdayMonIdx === 5,
      isSunday: weekdayMonIdx === 6,
    };
  });

  // Convert Monday-first (0=MON..6=SUN) to Sunday-first (0=SUN..6=SAT) for the classic print grid
  const firstDaySunIndex = (firstDayMonIndex + 1) % 7;
  const sunFirstCells: (typeof days[number] | null)[] = [
    ...Array.from({ length: firstDaySunIndex }, () => null),
    ...days,
  ];
  // Pad trailing empty slots to complete the final week row cleanly
  while (sunFirstCells.length % 7 !== 0) {
    sunFirstCells.push(null);
  }

  return (
    <div
      data-theme-id={dynamicTheme?.id ?? 'default'}
      data-calendar-layout={bottomLayout}
      className={`group relative w-full max-w-full min-w-0 overflow-hidden rounded-2xl transition-all duration-300 ${className}`}
      style={{
        background: matGradient ?? matBg,
        borderColor: cardBorderColor,
        borderStyle: cardBorderStyle,
        borderWidth: cardBorderStyle === 'double' ? '4px' : '1.5px',
        boxShadow: cardShadow,
      }}
    >
      {/* Subtle Inner Printed-Mat Hairline */}
      <div
        className="pointer-events-none absolute inset-[5px] z-20 rounded-[11px] border opacity-45"
        style={{ borderColor: stripBorder }}
        aria-hidden="true"
      />

      {/* Theme Decorative Corner Elements */}
      {dynamicTheme && showDecorations && (
        <ThemeCornerDecorations
          styleType={dynamicTheme.decorationStyle}
          primary={dynamicTheme.accentPrimary}
          secondary={dynamicTheme.accentSecondary}
        />
      )}

      {/* SECTION 1: Large Landscape Photograph Header */}
      <div
        className={`relative w-full overflow-hidden ${
          compact ? 'aspect-[16/9.2]' : 'aspect-[16/8.4]'
        }`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`${month} ${year} personalized calendar visual`}
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.015]"
          />
        ) : (
          <div className="paper-grain flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#EDF2F8] via-[#F6F8FB] to-[#FFFFFF] px-6 text-center">
            <div className="mt-14 flex flex-col items-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C8A24D]/40 bg-white/90 text-[#1D4ED8] shadow-sm">
                <ImagePlus className="h-5 w-5" />
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B1528]">
                Your Photograph Canvas
              </p>
              <p className="mt-1 max-w-xs text-[11px] text-[#5F6C82]">
                Upload a landscape memory to fill this panoramic frame
              </p>
            </div>
          </div>
        )}

        {/* Airy top luminous wash tuned to theme atmosphere */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[56%]"
          style={{
            background: imageUrl
              ? `linear-gradient(180deg, ${headerWashTop} 0%, ${headerWashMid} 55%, rgba(255,255,255,0) 100%)`
              : 'none',
          }}
        />

        {/* Soft bottom mat transition */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-11"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${matBg} 100%)`,
          }}
        />

        {/* SECTION 2 & 3: Artistic Month & Year + Editable Decorative Subtitle */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-4 pt-3.5 text-center sm:pt-5">
          <div className="relative inline-flex items-baseline justify-center">
            <span
              className={`${titleFontClass} leading-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.92)] ${
                titleFontClass === 'font-serif'
                  ? compact
                    ? 'text-3xl font-bold tracking-[0.06em] sm:text-4xl'
                    : 'text-4xl font-bold tracking-[0.08em] sm:text-5xl lg:text-6xl'
                  : compact
                    ? 'text-4xl sm:text-5xl'
                    : 'text-5xl sm:text-6xl lg:text-[4.35rem]'
              }`}
              style={{ color: titleColor }}
            >
              {month}
            </span>
            <span
              className={`ml-2 font-serif font-semibold ${
                compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base lg:text-lg'
              }`}
              style={{ color: yearColor, letterSpacing: yearTracking }}
            >
              {year}
            </span>
          </div>

          {/* Hairline + Theme Motif Divider */}
          <div className="mt-1 flex w-44 items-center justify-center gap-2 sm:w-56">
            <span
              className="h-px flex-1 opacity-75"
              style={{ backgroundColor: dividerColor }}
            />
            <MotifIcon motif={activeMotif} color={dividerColor} />
            <span
              className="h-px flex-1 opacity-75"
              style={{ backgroundColor: dividerColor }}
            />
          </div>

          {/* Editable Decorative Subtitle */}
          <p
            className={`mt-1 max-w-md font-serif italic tracking-wide ${
              compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'
            }`}
            style={{ color: taglineColor }}
          >
            {tagline}
          </p>
        </div>
      </div>

      {/* SECTION 4: Complete Accurate Calendar Dates */}
      <div
        className={`relative px-2.5 pb-3.5 pt-1 sm:px-4 sm:pb-4 ${
          compact ? '' : 'md:px-5 md:pb-5'
        }`}
        style={{ backgroundColor: matBg }}
      >
        {bottomLayout === 'ribbon' ? (
          /* Signature Reference Horizontal Ribbon — ALL 28/29/30/31 days included */
          <div
            className="w-full max-w-full overflow-x-auto rounded-lg border p-0.5 shadow-inner"
            style={{
              backgroundColor: stripBg,
              borderColor: stripBorder,
            }}
          >
            <div
              className="grid w-full min-w-[520px] rounded-[5px] border sm:min-w-0"
              style={{
                gridTemplateColumns: `repeat(${daysInMonth}, minmax(0, 1fr))`,
                borderColor: `${stripBorder}99`,
              }}
            >
              {days.map((d, idx) => {
                const isWeekend = d.isSaturday || d.isSunday;
                const numColor = d.isSaturday
                  ? saturdayColor
                  : d.isSunday
                    ? sundayColor
                    : dateNumberColor;
                const dayLabelColor = d.isSaturday
                  ? saturdayColor
                  : d.isSunday
                    ? sundayColor
                    : weekdayHeaderColor;

                return (
                  <div
                    key={d.dayNumber}
                    className={`flex flex-col items-center justify-between py-1.5 text-center sm:py-2 ${
                      idx !== days.length - 1 ? 'border-r' : ''
                    }`}
                    style={{
                      borderColor: `${stripBorder}55`,
                      backgroundColor: isWeekend ? weekendBoxTint : dateBoxTint,
                    }}
                  >
                    <span
                      className={`font-sans font-semibold tracking-tighter ${
                        compact ? 'text-[7px] sm:text-[8px]' : 'text-[8px] sm:text-[9px]'
                      }`}
                      style={{ color: dayLabelColor }}
                    >
                      {d.weekdayLabel}
                    </span>
                    <span
                      className={`mt-1 font-serif font-semibold leading-none ${
                        compact
                          ? 'text-xs sm:text-sm'
                          : 'text-sm sm:text-base md:text-[17px]'
                      }`}
                      style={{ color: numColor }}
                    >
                      {d.dayNumber}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Classic Print 7-Column Grid: SUN MON TUE WED THU FRI SAT */
          <div
            className="overflow-hidden rounded-lg border p-1 shadow-inner sm:p-1.5"
            style={{
              backgroundColor: stripBg,
              borderColor: stripBorder,
            }}
          >
            <div
              className="grid grid-cols-7 rounded-[5px] border"
              style={{ borderColor: `${stripBorder}88` }}
            >
              {WEEKDAYS_SUN_FIRST.map((wd, idx) => (
                <div
                  key={wd}
                  className={`border-b py-1.5 text-center text-[10px] font-bold tracking-[0.14em] sm:text-[11px] ${
                    idx !== 6 ? 'border-r' : ''
                  }`}
                  style={{
                    borderColor: `${stripBorder}66`,
                    color:
                      wd === 'SUN'
                        ? sundayColor
                        : wd === 'SAT'
                          ? saturdayColor
                          : weekdayHeaderColor,
                    backgroundColor:
                      wd === 'SUN' || wd === 'SAT' ? weekendBoxTint : dateBoxTint,
                  }}
                >
                  {wd}
                </div>
              ))}

              {sunFirstCells.map((cell, idx) => {
                const col = idx % 7;
                const isLastRow = idx >= sunFirstCells.length - 7;
                const isSun = col === 0;
                const isSat = col === 6;

                return (
                  <div
                    key={cell ? `day-${cell.dayNumber}` : `empty-${idx}`}
                    className={`flex h-9 items-center justify-center sm:h-10 ${
                      !isLastRow ? 'border-b' : ''
                    } ${col !== 6 ? 'border-r' : ''}`}
                    style={{
                      borderColor: `${stripBorder}45`,
                      backgroundColor:
                        cell && (isSun || isSat) ? weekendBoxTint : dateBoxTint,
                    }}
                  >
                    {cell && (
                      <span
                        className="font-serif text-sm font-semibold sm:text-base"
                        style={{
                          color: isSun
                            ? sundayColor
                            : isSat
                              ? saturdayColor
                              : dateNumberColor,
                        }}
                      >
                        {cell.dayNumber}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
