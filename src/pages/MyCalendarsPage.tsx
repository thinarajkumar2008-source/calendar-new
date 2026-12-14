import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  FolderHeart,
  FolderOpen,
  Pencil,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { NavPage, SavedCalendarRecord } from '../types/calendar';
import {
  DEFAULT_CREATE_PREVIEW_PALETTE,
  SAMPLE_CALENDARS,
} from '../data/sampleCalendars';
import { LandscapeCalendarCard } from '../components/LandscapeCalendarCard';
import {
  deleteSavedCalendar,
  getAllSavedCalendars,
} from '../utils/calendarStorage';
import { generateYearCalendar } from '../utils/calendarGenerator';
import { getMonthKey } from '../utils/monthKey';
import { resolveMonthTheme } from '../utils/dynamicThemeGenerator';
import { getThemePresetById } from '../data/themePresets';

interface MyCalendarsPageProps {
  onNavigate: (page: NavPage) => void;
  onOpenCalendar: (record: SavedCalendarRecord) => void;
}

export const MyCalendarsPage: React.FC<MyCalendarsPageProps> = ({
  onNavigate,
  onOpenCalendar,
}) => {
  const [savedCalendars, setSavedCalendars] = useState<SavedCalendarRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const loadCalendars = async () => {
    setLoading(true);
    try {
      const records = await getAllSavedCalendars();
      setSavedCalendars(records);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendars();
  }, []);

  const handleDelete = async (record: SavedCalendarRecord) => {
    await deleteSavedCalendar(record.id);
    setSavedCalendars((prev) => prev.filter((item) => item.id !== record.id));
    setStatusNote(`Deleted "${record.title}" from IndexedDB.`);
  };

  const sampleSaved = SAMPLE_CALENDARS[0];

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F4F6F9] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE3EE] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A24D]/40 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6D23]">
              <FolderHeart className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Personal Archive · IndexedDB
            </div>
            <h1 className="mt-3 font-serif text-3xl font-bold text-[#0B1528] sm:text-4xl">
              My Calendars
            </h1>
            <p className="mt-1.5 text-sm text-[#5F6C82]">
              Saved calendars remain securely stored in your browser via IndexedDB across refreshes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#0B1528] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-sm ring-1 ring-[#C8A24D]/40 transition-colors hover:bg-[#1D4ED8] sm:self-auto"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D8B768]" />
            CREATE MY CALENDAR
          </button>
        </div>

        {statusNote && (
          <div
            role="status"
            className="mt-5 flex items-center justify-between rounded-xl border border-[#1D4ED8]/30 bg-[#EFF6FF] px-4 py-3 text-xs font-medium text-[#0B1528]"
          >
            <span>{statusNote}</span>
            <button
              type="button"
              onClick={() => setStatusNote(null)}
              className="text-[11px] font-semibold text-[#1D4ED8] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="mt-12 rounded-2xl border border-[#DCE3EE] bg-white p-10 text-center text-sm text-[#5F6C82]">
            Loading saved calendars from IndexedDB...
          </div>
        ) : savedCalendars.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-center"
          >
            <div className="min-w-0 rounded-3xl border border-[#DCE3EE] bg-white p-7 shadow-xs lg:col-span-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
                Ready To Begin
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0B1528]">
                Start Your First Story Collection
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5F6C82]">
                You haven&apos;t saved a personalized calendar yet. Open the Create
                Calendar studio, personalize your months, and click{' '}
                <span className="font-semibold text-[#0B1528]">Save Calendar</span> to keep it here permanently.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#0B1528]"
              >
                Open Create Studio
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="min-w-0 rounded-3xl border border-[#DCE3EE] bg-white p-5 shadow-xs lg:col-span-7">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#5F6C82]">
                Sample Saved Edition Preview
              </p>
              <LandscapeCalendarCard
                month={sampleSaved.month}
                year={sampleSaved.year}
                tagline={sampleSaved.tagline}
                imageUrl={sampleSaved.imageUrl}
                motif={sampleSaved.motif}
                daysInMonth={sampleSaved.daysInMonth}
                firstDayMonIndex={sampleSaved.firstDayMonIndex}
                palette={sampleSaved.palette}
                compact
              />
            </div>
          </motion.div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {savedCalendars.map((record) => {
              const cal = generateYearCalendar(record.year);
              const photoCount = Object.keys(record.monthlyPhotos).length;
              const customCount = Object.keys(record.monthlyCustomizations).length;

              // Pick best cover month to display in the preview card
              const previewMonth =
                cal.months.find((m) =>
                  Boolean(record.monthlyPhotos[getMonthKey(record.year, m.monthIndex)])
                ) ??
                cal.months.find((m) =>
                  Boolean(
                    record.monthlyCustomizations[getMonthKey(record.year, m.monthIndex)]
                  )
                ) ??
                cal.months[5]; // Default June

              const previewKey = getMonthKey(record.year, previewMonth.monthIndex);
              const previewPhoto = record.monthlyPhotos[previewKey];
              const previewCustom = record.monthlyCustomizations[previewKey];
              const previewTheme = resolveMonthTheme(
                previewPhoto?.analysis?.themeId,
                previewPhoto?.analysis?.dominantColors,
                previewCustom
              );
              const previewSubtitle =
                previewCustom?.customSubtitle ??
                (previewCustom?.themeId
                  ? getThemePresetById(previewCustom.themeId).defaultTagline
                  : previewPhoto?.analysis
                    ? getThemePresetById(previewPhoto.analysis.themeId).defaultTagline
                    : previewMonth.defaultTagline);

              return (
                <motion.article
                  key={record.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="min-w-0 flex flex-col rounded-3xl border border-[#DCE3EE] bg-white p-5 shadow-xs transition-all hover:border-[#C8A24D]/70 hover:shadow-md sm:p-6"
                >
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1D4ED8]">
                        {record.year} Edition · {photoCount} Photo
                        {photoCount === 1 ? '' : 's'} · {customCount} Styled
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1528]">
                        {record.title}
                      </h2>
                      <p className="text-[11px] text-[#5F6C82]">
                        Last saved: {new Date(record.updatedAt).toLocaleString()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(record)}
                      aria-label={`Delete ${record.title}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>

                  <LandscapeCalendarCard
                    month={previewMonth.name}
                    year={record.year}
                    tagline={previewSubtitle}
                    imageUrl={previewPhoto?.imageUrl ?? null}
                    motif={previewTheme?.motif ?? 'sun'}
                    daysInMonth={previewMonth.daysInMonth}
                    firstDayMonIndex={previewMonth.firstDayMonIndex}
                    palette={DEFAULT_CREATE_PREVIEW_PALETTE}
                    dynamicTheme={previewTheme}
                    bottomLayout={previewCustom?.bottomLayout ?? 'ribbon'}
                    showDecorations={previewCustom?.showDecorations ?? true}
                    compact
                  />

                  <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#E6EBF2] pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenCalendar(record)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0B1528] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      <FolderOpen className="h-3.5 w-3.5 text-[#D8B768]" />
                      Reopen Calendar
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCalendar(record)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#1D4ED8] bg-white px-4 py-2.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Calendar
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
