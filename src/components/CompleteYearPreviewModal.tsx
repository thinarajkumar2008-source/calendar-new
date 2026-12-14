import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Pencil,
  Printer,
  Sparkles,
  X,
} from 'lucide-react';
import { GeneratedMonth } from '../utils/calendarGenerator';
import { MonthCustomization, MonthPhotoEntry } from '../types/calendar';
import { getMonthKey } from '../utils/monthKey';
import { resolveMonthTheme } from '../utils/dynamicThemeGenerator';
import { getThemePresetById } from '../data/themePresets';
import { DEFAULT_CREATE_PREVIEW_PALETTE } from '../data/sampleCalendars';
import { LandscapeCalendarCard } from './LandscapeCalendarCard';

interface CompleteYearPreviewModalProps {
  isOpen: boolean;
  year: number;
  months: GeneratedMonth[];
  monthlyPhotos: Record<string, MonthPhotoEntry>;
  monthlyCustomizations: Record<string, MonthCustomization>;
  onClose: () => void;
  onEditMonth: (monthIndex: number) => void;
  onOpenPrint?: () => void;
}

export const CompleteYearPreviewModal: React.FC<CompleteYearPreviewModalProps> = ({
  isOpen,
  year,
  months,
  monthlyPhotos,
  monthlyCustomizations,
  onClose,
  onEditMonth,
  onOpenPrint,
}) => {
  /** null = 12-month overview grid, number = focused single-month spotlight view */
  const [spotlightIndex, setSpotlightIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSpotlightIndex(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handlePrevMonth = () => {
    setSpotlightIndex((prev) =>
      prev === null ? 11 : (prev + 11) % 12
    );
  };

  const handleNextMonth = () => {
    setSpotlightIndex((prev) =>
      prev === null ? 0 : (prev + 1) % 12
    );
  };

  const renderMonthData = (month: GeneratedMonth) => {
    const monthKey = getMonthKey(year, month.monthIndex);
    const photo = monthlyPhotos[monthKey];
    const customization = monthlyCustomizations[monthKey];
    const theme = resolveMonthTheme(
      photo?.analysis?.themeId,
      photo?.analysis?.dominantColors,
      customization
    );
    const defaultSubtitle =
      (customization?.themeId
        ? getThemePresetById(customization.themeId).defaultTagline
        : photo?.analysis
          ? getThemePresetById(photo.analysis.themeId).defaultTagline
          : null) ?? month.defaultTagline;
    const subtitle = customization?.customSubtitle ?? defaultSubtitle;

    return {
      monthKey,
      photo,
      customization,
      theme,
      subtitle,
      bottomLayout: customization?.bottomLayout ?? 'ribbon',
      showDecorations: customization?.showDecorations ?? true,
    };
  };

  const activeSpotlightMonth =
    spotlightIndex !== null ? months[spotlightIndex] : null;
  const activeSpotlightData = activeSpotlightMonth
    ? renderMonthData(activeSpotlightMonth)
    : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#F4F6F9]"
          role="dialog"
          aria-modal="true"
          aria-label={`Complete Year Preview for ${year}`}
        >
          {/* Sticky Top Bar */}
          <header className="sticky top-0 z-20 border-b border-[#DCE3EE] bg-white/95 px-4 py-3.5 shadow-xs backdrop-blur-md sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1D4ED8]">
                    Complete Year Preview
                  </span>
                  <h2 className="font-serif text-xl font-bold text-[#0B1528] sm:text-2xl">
                    {spotlightIndex !== null && activeSpotlightMonth
                      ? `${activeSpotlightMonth.name} ${year}`
                      : `${year} — All 12 Monthly Calendars`}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {spotlightIndex !== null ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setSpotlightIndex(null)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white"
                    >
                      <Grid3X3 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      Back to Year Overview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEditMonth(spotlightIndex);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B1528]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Month
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSpotlightIndex(0)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white"
                  >
                    Single Month View
                  </button>
                )}

                {onOpenPrint && (
                  <button
                    type="button"
                    onClick={onOpenPrint}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0B1528] bg-white px-4 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:bg-[#0B1528] hover:text-white"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    Print Calendar
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close complete year preview"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1528] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1C3157]"
                >
                  <X className="h-3.5 w-3.5 text-[#D8B768]" />
                  Close
                </button>
              </div>
            </div>
          </header>

          {/* Scrollable Gallery Body */}
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <div className="mx-auto max-w-7xl">
              {spotlightIndex !== null && activeSpotlightMonth && activeSpotlightData ? (
                /* Focused Single-Month Spotlight View */
                <div className="mx-auto max-w-5xl space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE3EE] bg-white px-4 py-3 shadow-xs">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4 text-[#1D4ED8]" />
                      Previous Month
                    </button>

                    <div className="text-center">
                      <p className="font-mono text-xs font-semibold text-[#1D4ED8]">
                        {activeSpotlightData.monthKey} · {spotlightIndex + 1} / 12
                      </p>
                      <p className="text-[11px] text-[#5F6C82]">
                        {activeSpotlightData.theme?.label ?? 'CALENDRA CLASSIC'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white"
                    >
                      Next Month
                      <ChevronRight className="h-4 w-4 text-[#1D4ED8]" />
                    </button>
                  </div>

                  <LandscapeCalendarCard
                    month={activeSpotlightMonth.name}
                    year={year}
                    tagline={activeSpotlightData.subtitle}
                    imageUrl={activeSpotlightData.photo?.imageUrl ?? null}
                    motif={activeSpotlightData.theme?.motif ?? 'sun'}
                    daysInMonth={activeSpotlightMonth.daysInMonth}
                    firstDayMonIndex={activeSpotlightMonth.firstDayMonIndex}
                    palette={DEFAULT_CREATE_PREVIEW_PALETTE}
                    dynamicTheme={activeSpotlightData.theme}
                    bottomLayout={activeSpotlightData.bottomLayout}
                    showDecorations={activeSpotlightData.showDecorations}
                  />
                </div>
              ) : (
                /* Responsive 12-Month Landscape Gallery Overview */
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {months.map((month) => {
                    const data = renderMonthData(month);
                    return (
                      <article
                        key={data.monthKey}
                        className="min-w-0 rounded-2xl border border-[#DCE3EE] bg-white p-4 shadow-xs transition-all hover:border-[#C8A24D]/70 hover:shadow-md sm:p-5"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-[10px] font-semibold text-[#1D4ED8]">
                              {data.monthKey} · {data.theme?.label ?? 'DEFAULT EDITION'}
                            </span>
                            <h3 className="font-serif text-lg font-bold text-[#0B1528]">
                              {month.name} {year}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSpotlightIndex(month.monthIndex)}
                              className="rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onEditMonth(month.monthIndex);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0B1528] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                            >
                              <Pencil className="h-3 w-3 text-[#D8B768]" />
                              Edit Month
                            </button>
                          </div>
                        </div>

                        <LandscapeCalendarCard
                          month={month.name}
                          year={year}
                          tagline={data.subtitle}
                          imageUrl={data.photo?.imageUrl ?? null}
                          motif={data.theme?.motif ?? 'sun'}
                          daysInMonth={month.daysInMonth}
                          firstDayMonIndex={month.firstDayMonIndex}
                          palette={DEFAULT_CREATE_PREVIEW_PALETTE}
                          dynamicTheme={data.theme}
                          bottomLayout={data.bottomLayout}
                          showDecorations={data.showDecorations}
                          compact
                        />
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
