import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import {
  GeneratedMonth,
  WEEKDAY_HEADERS_MON_FIRST,
} from '../utils/calendarGenerator';
import { MonthCustomization, MonthPhotoEntry } from '../types/calendar';
import { getMonthKey } from '../utils/monthKey';
import { resolveMonthTheme } from '../utils/dynamicThemeGenerator';

interface YearCalendarGridProps {
  year: number;
  months: GeneratedMonth[];
  selectedMonthIndex: number;
  monthlyPhotos: Record<string, MonthPhotoEntry>;
  monthlyCustomizations: Record<string, MonthCustomization>;
  onSelectMonth: (monthIndex: number) => void;
}

export const YearCalendarGrid: React.FC<YearCalendarGridProps> = ({
  year,
  months,
  selectedMonthIndex,
  monthlyPhotos,
  monthlyCustomizations,
  onSelectMonth,
}) => {
  const customizedCount = months.filter((m) => {
    const k = getMonthKey(year, m.monthIndex);
    return Boolean(monthlyPhotos[k] || monthlyCustomizations[k]);
  }).length;

  return (
    <section aria-label={`All 12 Months for ${year}`} className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
            Generated Annual Grid · {customizedCount}/12 Customized
          </span>
          <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#0B1528]">
            {year} — All 12 Months
          </h2>
        </div>
        <p className="text-xs text-[#5F6C82]">
          Each themed month renders its own colors, borders, and typography independently under <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#0B1528] ring-1 ring-[#DCE3EE]">YYYY-MM</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {months.map((month) => {
          const isSelected = month.monthIndex === selectedMonthIndex;
          const monthKey = getMonthKey(year, month.monthIndex);
          const photo = monthlyPhotos[monthKey];
          const customization = monthlyCustomizations[monthKey];
          const monthTheme = resolveMonthTheme(
            photo?.analysis?.themeId,
            photo?.analysis?.dominantColors,
            customization
          );

          return (
            <motion.button
              key={monthKey}
              type="button"
              data-month-key={monthKey}
              data-month-theme={monthTheme?.id ?? 'default'}
              onClick={() => onSelectMonth(month.monthIndex)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: month.monthIndex * 0.015 }}
              aria-pressed={isSelected}
              style={
                monthTheme
                  ? {
                      background: monthTheme.matGradient,
                      borderColor: monthTheme.cardBorderColor,
                      borderWidth:
                        monthTheme.cardBorderStyle === 'double' ? '3px' : '1.5px',
                      borderStyle: monthTheme.cardBorderStyle,
                    }
                  : undefined
              }
              className={`min-w-0 flex flex-col overflow-hidden rounded-2xl text-left transition-all ${
                monthTheme
                  ? isSelected
                    ? 'shadow-md ring-2 ring-[#1D4ED8]/30'
                    : 'shadow-xs hover:shadow-md'
                  : isSelected
                    ? 'border border-[#1D4ED8] bg-white shadow-md ring-2 ring-[#1D4ED8]/20'
                    : 'border border-[#DCE3EE] bg-white/95 shadow-xs hover:border-[#C8A24D]/70 hover:shadow-sm'
              }`}
            >
              {/* Independent Month Photo Strip */}
              {photo && (
                <div className="relative h-20 w-full overflow-hidden border-b border-black/10 bg-[#0B1528]/5">
                  <img
                    src={photo.imageUrl}
                    alt={`${month.name} ${year} assigned photo`}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide text-white shadow-xs backdrop-blur-xs"
                    style={{
                      backgroundColor: monthTheme
                        ? `${monthTheme.accentPrimary}E6`
                        : 'rgba(11,21,40,0.85)',
                    }}
                  >
                    {monthTheme ? monthTheme.label : 'Photo Added'}
                  </span>
                </div>
              )}

              <div className="p-4">
                {/* Month Header */}
                <div
                  className="flex items-start justify-between gap-2 border-b pb-2.5"
                  style={{
                    borderColor: monthTheme
                      ? `${monthTheme.stripBorder}88`
                      : '#E6EBF2',
                  }}
                >
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className="mt-1 h-2 w-2 shrink-0 rounded-full ring-1 ring-black/10"
                        style={{
                          backgroundColor: monthTheme
                            ? monthTheme.accentPrimary
                            : '#5276D8',
                        }}
                        aria-hidden="true"
                      />
                      <h3
                        className={`${monthTheme?.titleFontClass === 'font-script' ? 'font-script text-2xl leading-none' : 'font-serif text-lg font-bold'}`}
                        style={{
                          color: monthTheme ? monthTheme.titleColor : '#20232B',
                        }}
                      >
                        {month.name}
                      </h3>
                      <span
                        className="text-xs font-semibold"
                        style={{
                          color: monthTheme ? monthTheme.yearColor : '#5276D8',
                        }}
                      >
                        {month.year}
                      </span>
                    </div>
                    <p
                      className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                      style={{
                        color: monthTheme
                          ? monthTheme.weekdayHeaderColor
                          : '#5F6C82',
                      }}
                    >
                      <span>{month.daysInMonth} Days</span>
                      <span>·</span>
                      <span className="font-mono normal-case">{monthKey}</span>
                    </p>
                  </div>

                  {month.isLeapMonth ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#C8A24D]/50 bg-[#F9F3E3] px-2 py-0.5 text-[10px] font-semibold text-[#8E6D23]">
                      <Sparkles className="h-2.5 w-2.5 text-[#C8A24D]" />
                      Feb 29
                    </span>
                  ) : monthTheme && !photo ? (
                    <span
                      className="rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide text-white"
                      style={{ backgroundColor: monthTheme.accentPrimary }}
                    >
                      {monthTheme.label}
                    </span>
                  ) : isSelected ? (
                    <span className="rounded-full bg-[#0B1528] px-2 py-0.5 text-[10px] font-semibold text-[#D8B768]">
                      Selected
                    </span>
                  ) : null}
                </div>

                {/* Weekday Headings */}
                <div className="mt-3 grid grid-cols-7 gap-1 text-center">
                  {WEEKDAY_HEADERS_MON_FIRST.map((wd) => (
                    <span
                      key={wd}
                      className="text-[9px] font-bold tracking-wider"
                      style={{
                        color:
                          wd === 'SAT'
                            ? monthTheme?.saturdayColor ?? '#1D4ED8'
                            : wd === 'SUN'
                              ? monthTheme?.sundayColor ?? '#B45309'
                              : monthTheme?.weekdayHeaderColor ?? '#64748B',
                      }}
                    >
                      {wd}
                    </span>
                  ))}
                </div>

                {/* Dates Grid */}
                <div className="mt-1.5 grid grid-cols-7 gap-1 text-center">
                  {month.calendarCells.map((cell, idx) => {
                    if (!cell) {
                      return (
                        <span
                          key={`blank-${idx}`}
                          className="h-6"
                          aria-hidden="true"
                        />
                      );
                    }

                    const isFeb29 = month.isLeapMonth && cell.dayNumber === 29;
                    const isWeekend = cell.isSaturday || cell.isSunday;
                    return (
                      <span
                        key={cell.dayNumber}
                        className={`flex h-6 items-center justify-center rounded-md text-xs font-medium ${
                          isFeb29 ? 'font-bold ring-1 ring-[#C8A24D]' : ''
                        }`}
                        style={{
                          color: isFeb29
                            ? '#8E6D23'
                            : cell.isSaturday
                              ? monthTheme?.saturdayColor ?? '#1D4ED8'
                              : cell.isSunday
                                ? monthTheme?.sundayColor ?? '#B45309'
                                : monthTheme?.dateNumberColor ?? '#0B1528',
                          backgroundColor: isFeb29
                            ? '#F9F3E3'
                            : isWeekend && monthTheme
                              ? monthTheme.weekendBoxTint
                              : undefined,
                        }}
                      >
                        {cell.dayNumber}
                      </span>
                    );
                  })}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
