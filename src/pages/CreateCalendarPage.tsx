import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  Image as ImageIcon,
  Printer,
  Save,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_CREATE_PREVIEW_PALETTE } from '../data/sampleCalendars';
import { getThemePresetById } from '../data/themePresets';
import { resolveMonthTheme } from '../utils/dynamicThemeGenerator';
import { LandscapeCalendarCard } from '../components/LandscapeCalendarCard';
import { YearSelectorBar } from '../components/YearSelectorBar';
import { YearCalendarGrid } from '../components/YearCalendarGrid';
import { PersonalizeCalendarPanel } from '../components/PersonalizeCalendarPanel';
import { MonthCustomizationPanel } from '../components/MonthCustomizationPanel';
import { ImageAnalysisCard } from '../components/ImageAnalysisCard';
import { ImagePreviewModal } from '../components/ImagePreviewModal';
import { ImageCropModal } from '../components/ImageCropModal';
import { CompleteYearPreviewModal } from '../components/CompleteYearPreviewModal';
import { PrintCalendarModal } from '../components/PrintCalendarModal';
import { generateYearCalendar } from '../utils/calendarGenerator';
import { analyzeCalendarImage } from '../utils/imageAnalyzer';
import {
  downloadCompleteYearPdf,
  downloadMonthPng,
} from '../utils/calendarExporter';
import {
  saveCalendarToDb,
  saveWorkingDraftToDb,
  getWorkingDraftFromDb,
} from '../utils/calendarStorage';
import type { ExplorePresetRequest } from '../App';
import {
  CalendarBottomLayout,
  CustomColorOverrides,
  MonthCustomization,
  MonthPhotoEntry,
  SavedCalendarRecord,
  StagedUpload,
  ThemeId,
} from '../types/calendar';
import { getMonthKey } from '../utils/monthKey';

/**
 * Part 1–7:
 * Complete independent customization per unique YYYY-MM identifier:
 * photograph, theme, color palette, subtitle, background, typography,
 * decorations, and calendar design (Ribbon vs SUN-SAT Grid).
 */
interface CreateCalendarPageProps {
  initialCalendar?: SavedCalendarRecord | null;
  onClearLoaded?: () => void;
  explorePreset?: ExplorePresetRequest | null;
  onClearExplorePreset?: () => void;
}

export const CreateCalendarPage: React.FC<CreateCalendarPageProps> = ({
  initialCalendar = null,
  onClearLoaded,
  explorePreset = null,
  onClearExplorePreset,
}) => {
  const [savedCalendarId, setSavedCalendarId] = useState<string | null>(null);
  const [calendarTitle, setCalendarTitle] = useState<string>('My 2026 Calendar');
  const [hasCustomTitle, setHasCustomTitle] = useState<boolean>(false);
  const [draftHydrated, setDraftHydrated] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(5); // June default
  const [monthlyPhotos, setMonthlyPhotos] = useState<Record<string, MonthPhotoEntry>>({});
  const [monthlyCustomizations, setMonthlyCustomizations] = useState<
    Record<string, MonthCustomization>
  >({});
  const [stagedUpload, setStagedUpload] = useState<StagedUpload | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [previewModalSource, setPreviewModalSource] = useState<'staged' | 'applied' | null>(null);
  const [cropModalSource, setCropModalSource] = useState<'staged' | 'applied' | null>(null);
  const [yearPreviewOpen, setYearPreviewOpen] = useState<boolean>(false);
  const [printModalOpen, setPrintModalOpen] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);

  // Hydrate working draft from IndexedDB on initial mount (survives tab switches & refreshes)
  useEffect(() => {
    if (initialCalendar) {
      setSavedCalendarId(initialCalendar.id);
      setCalendarTitle(initialCalendar.title);
      setHasCustomTitle(true);
      setSelectedYear(initialCalendar.year);
      setMonthlyPhotos(initialCalendar.monthlyPhotos ?? {});
      setMonthlyCustomizations(initialCalendar.monthlyCustomizations ?? {});
      setStagedUpload(null);
      setStatusMessage(`Reopened "${initialCalendar.title}" (${initialCalendar.year}).`);
      setDraftHydrated(true);
      onClearLoaded?.();
      return;
    }

    let cancelled = false;
    getWorkingDraftFromDb()
      .then((draft) => {
        if (cancelled) return;
        if (draft) {
          setSelectedYear(draft.year);
          setCalendarTitle(draft.title || `My ${draft.year} Calendar`);
          setMonthlyPhotos(draft.monthlyPhotos ?? {});
          setMonthlyCustomizations(draft.monthlyCustomizations ?? {});
        }
      })
      .catch(() => {
        // IndexedDB unavailable in restricted environments; continue cleanly in memory
      })
      .finally(() => {
        if (!cancelled) setDraftHydrated(true);
      });

    return () => {
      cancelled = true;
    };
  }, [initialCalendar, onClearLoaded]);

  // Apply Explore layout preset if user clicked "Use This Layout" on Explore page
  useEffect(() => {
    if (!explorePreset || !draftHydrated) return;
    const key = getMonthKey(explorePreset.year, explorePreset.monthIndex);
    setSelectedYear(explorePreset.year);
    setSelectedMonthIndex(explorePreset.monthIndex);
    setMonthlyCustomizations((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] ?? { id: key }),
        id: key,
        themeId: explorePreset.themeId,
        customSubtitle: explorePreset.tagline,
      },
    }));
    setStatusMessage(`Loaded ${explorePreset.themeId.toUpperCase()} layout for ${key}.`);
    onClearExplorePreset?.();
  }, [explorePreset, draftHydrated, onClearExplorePreset]);

  // Keep default title aligned with selectedYear unless user edited it
  useEffect(() => {
    if (!hasCustomTitle) {
      setCalendarTitle(`My ${selectedYear} Calendar`);
    }
  }, [selectedYear, hasCustomTitle]);

  // Auto-save working draft to IndexedDB whenever photos/themes/year change
  useEffect(() => {
    if (!draftHydrated) return;
    const now = new Date().toISOString();
    saveWorkingDraftToDb({
      title: calendarTitle,
      year: selectedYear,
      monthlyPhotos,
      monthlyCustomizations,
      createdAt: now,
      updatedAt: now,
    }).catch(() => {
      // Ignore silent auto-draft errors; explicit Save surfaces quota alerts
    });
  }, [draftHydrated, calendarTitle, selectedYear, monthlyPhotos, monthlyCustomizations]);

  const yearCalendar = useMemo(
    () => generateYearCalendar(selectedYear),
    [selectedYear]
  );
  const selectedMonth = yearCalendar.months[selectedMonthIndex];
  const activeMonthKey = getMonthKey(selectedYear, selectedMonthIndex);
  const activeAppliedPhoto = monthlyPhotos[activeMonthKey];
  const activeCustomization = monthlyCustomizations[activeMonthKey];

  const activeDynamicTheme = resolveMonthTheme(
    activeAppliedPhoto?.analysis?.themeId,
    activeAppliedPhoto?.analysis?.dominantColors,
    activeCustomization
  );

  const defaultSubtitleForActiveMonth =
    (activeCustomization?.themeId
      ? getThemePresetById(activeCustomization.themeId).defaultTagline
      : activeAppliedPhoto?.analysis
        ? getThemePresetById(activeAppliedPhoto.analysis.themeId).defaultTagline
        : null) ?? selectedMonth.defaultTagline;

  const activeSubtitle =
    activeCustomization?.customSubtitle ?? defaultSubtitleForActiveMonth;
  const activeBottomLayout: CalendarBottomLayout =
    activeCustomization?.bottomLayout ?? 'ribbon';
  const activeShowDecorations = activeCustomization?.showDecorations ?? true;

  const updateMonthCustomization = (
    monthKey: string,
    patch: Partial<MonthCustomization>
  ) => {
    setMonthlyCustomizations((prev) => {
      const current = prev[monthKey] ?? { id: monthKey };
      return {
        ...prev,
        [monthKey]: {
          ...current,
          ...patch,
          id: monthKey,
        },
      };
    });
  };

  const handleAddToCalendar = async () => {
    if (!stagedUpload || isAnalyzing) return;

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeCalendarImage(
        stagedUpload.imageUrl,
        stagedUpload.fileName
      );

      const entry: MonthPhotoEntry = {
        id: activeMonthKey,
        year: selectedYear,
        monthIndex: selectedMonthIndex,
        imageUrl: stagedUpload.imageUrl,
        originalImageUrl: stagedUpload.originalImageUrl,
        fileName: stagedUpload.fileName,
        mimeType: stagedUpload.mimeType,
        appliedAt: new Date().toISOString(),
        analysis,
      };

      setMonthlyPhotos((prev) => ({
        ...prev,
        [activeMonthKey]: entry,
      }));
      // Ensure a newly applied photograph's detected theme overrides any stale manual theme preset
      setMonthlyCustomizations((prev) => {
        const existing = prev[activeMonthKey];
        if (!existing) return prev;
        return {
          ...prev,
          [activeMonthKey]: {
            ...existing,
            themeId: undefined,
            customColors: undefined,
          },
        };
      });
      setStagedUpload(null);
      setStatusMessage(
        `Applied "${entry.fileName}" to ${selectedMonth.name} ${selectedYear} (${activeMonthKey}) · Detected Theme: ${analysis.detectedThemeLabel}.`
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleChangeTheme = (themeId: ThemeId) => {
    const preset = getThemePresetById(themeId);
    // Clear manual color overrides when switching to a fresh theme preset for this month
    setMonthlyCustomizations((prev) => {
      const current = prev[activeMonthKey] ?? { id: activeMonthKey };
      return {
        ...prev,
        [activeMonthKey]: {
          ...current,
          id: activeMonthKey,
          themeId: preset.id,
          customColors: undefined,
        },
      };
    });

    if (activeAppliedPhoto?.analysis) {
      setMonthlyPhotos((prev) => ({
        ...prev,
        [activeAppliedPhoto.id]: {
          ...activeAppliedPhoto,
          analysis: {
            ...activeAppliedPhoto.analysis!,
            themeId: preset.id,
            detectedThemeLabel: preset.label,
            confidenceNote: `Theme manually selected by user (${preset.label}).`,
          },
        },
      }));
    }

    setStatusMessage(
      `Updated ${selectedMonth.name} ${selectedYear} (${activeMonthKey}) theme to ${preset.label}. Other months unchanged.`
    );
  };

  const handleChangeSubtitle = (value: string) => {
    updateMonthCustomization(activeMonthKey, { customSubtitle: value });
  };

  const handleChangeColor = (
    key: keyof CustomColorOverrides,
    value: string
  ) => {
    const currentColors = activeCustomization?.customColors ?? {};
    updateMonthCustomization(activeMonthKey, {
      customColors: {
        ...currentColors,
        [key]: value,
      },
    });
  };

  const handleChangeFont = (font: 'font-script' | 'font-serif') => {
    updateMonthCustomization(activeMonthKey, { titleFont: font });
  };

  const handleToggleDecorations = () => {
    updateMonthCustomization(activeMonthKey, {
      showDecorations: !activeShowDecorations,
    });
  };

  const handleChangeLayout = (layout: CalendarBottomLayout) => {
    updateMonthCustomization(activeMonthKey, { bottomLayout: layout });
  };

  const handleResetDesign = () => {
    setMonthlyCustomizations((prev) => {
      const next = { ...prev };
      delete next[activeMonthKey];
      return next;
    });
    setStatusMessage(
      `Reset design customization for ${selectedMonth.name} ${selectedYear} (${activeMonthKey}) only.`
    );
  };

  const handleRemoveApplied = (monthKey: string) => {
    setMonthlyPhotos((prev) => {
      const next = { ...prev };
      delete next[monthKey];
      return next;
    });
    setStatusMessage(`Removed photograph from ${monthKey}.`);
  };

  const handleDownloadMonthPng = async () => {
    if (isExportingPng) return;
    setIsExportingPng(true);
    try {
      const fileName = await downloadMonthPng({
        month: selectedMonth,
        year: selectedYear,
        photo: activeAppliedPhoto,
        customization: activeCustomization,
      });
      setStatusMessage(`Downloaded high-resolution PNG: ${fileName}`);
    } catch {
      setStatusMessage('Unable to export PNG. Please try again.');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadYearPdf = async () => {
    if (pdfProgress) return;
    setPdfProgress('1/12');
    try {
      const fileName = await downloadCompleteYearPdf(
        selectedYear,
        yearCalendar.months,
        monthlyPhotos,
        monthlyCustomizations,
        (current, total) => setPdfProgress(`${current}/${total}`)
      );
      setStatusMessage(`Downloaded 12-page landscape PDF: ${fileName}`);
    } catch {
      setStatusMessage('Unable to generate PDF. Please try again.');
    } finally {
      setPdfProgress(null);
    }
  };

  const handlePrintCalendar = () => {
    setPrintModalOpen(true);
  };

  const handleSaveCalendar = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      // Deterministic per-year ID keeps one focused personal calendar per year (no duplicate project clutter)
      const id = savedCalendarId ?? `calendra-year-${selectedYear}`;
      const record: SavedCalendarRecord = {
        id,
        title: calendarTitle.trim() || `My ${selectedYear} Calendar`,
        year: selectedYear,
        monthlyPhotos,
        monthlyCustomizations,
        createdAt: initialCalendar?.createdAt ?? now,
        updatedAt: now,
      };
      await saveCalendarToDb(record);
      setSavedCalendarId(id);
      setStatusMessage(
        `Saved "${record.title}" (${selectedYear}) to browser IndexedDB (My Calendars).`
      );
    } catch (err) {
      setStatusMessage(
        err instanceof Error
          ? err.message
          : 'Unable to save calendar to browser storage. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleTriggerReplaceImage = () => {
    document.getElementById('calendra-photo-upload')?.click();
  };

  const handleApplyCrop = (croppedDataUrl: string) => {
    if (cropModalSource === 'staged' && stagedUpload) {
      setStagedUpload({
        ...stagedUpload,
        imageUrl: croppedDataUrl,
      });
      setStatusMessage('Cropped image preview updated. Click ADD TO CALENDAR to apply.');
    } else if (cropModalSource === 'applied' && activeAppliedPhoto) {
      setMonthlyPhotos((prev) => ({
        ...prev,
        [activeAppliedPhoto.id]: {
          ...activeAppliedPhoto,
          imageUrl: croppedDataUrl,
        },
      }));
      setStatusMessage(`Updated cropped photograph for ${activeAppliedPhoto.id}.`);
    }
    setCropModalSource(null);
  };

  const previewTarget =
    previewModalSource === 'staged'
      ? stagedUpload
        ? {
            imageUrl: stagedUpload.imageUrl,
            fileName: stagedUpload.fileName,
            label: 'Staged Photograph Preview',
            subtitle: `Not yet applied · Target: ${selectedMonth.name} ${selectedYear}`,
          }
        : null
      : previewModalSource === 'applied' && activeAppliedPhoto
        ? {
            imageUrl: activeAppliedPhoto.imageUrl,
            fileName: activeAppliedPhoto.fileName,
            label: `${selectedMonth.name} ${selectedYear} Photograph`,
            subtitle: `ID: ${activeAppliedPhoto.id}`,
          }
        : null;

  const cropTarget =
    cropModalSource === 'staged'
      ? stagedUpload
        ? {
            imageUrl: stagedUpload.originalImageUrl,
            fileName: stagedUpload.fileName,
          }
        : null
      : cropModalSource === 'applied' && activeAppliedPhoto
        ? {
            imageUrl: activeAppliedPhoto.originalImageUrl,
            fileName: activeAppliedPhoto.fileName,
          }
        : null;

  const yearCustomizedCount = yearCalendar.months.filter((m) => {
    const k = getMonthKey(selectedYear, m.monthIndex);
    return Boolean(monthlyPhotos[k] || monthlyCustomizations[k]);
  }).length;

  return (
    <div className="min-h-[calc(100vh-5rem)] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Studio Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="no-print flex flex-col justify-between gap-4 border-b border-[#E8E5DF] pb-6 md:flex-row md:items-end"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/45 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6D23] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
              Calendra Creation Studio
            </div>
            <h1 className="mt-3 font-serif text-3xl font-bold text-[#20232B] sm:text-4xl">
              Create Your Personalized Calendar
            </h1>
            <p className="mt-1.5 text-sm text-[#737783]">
              Customize every single month independently — photograph, theme, colors, subtitle, typography, decorations, and calendar design.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              aria-label="Calendar Title"
              value={calendarTitle}
              onChange={(e) => {
                setCalendarTitle(e.target.value);
                setHasCustomTitle(true);
              }}
              placeholder="Calendar name..."
              className="w-44 rounded-xl border border-[#E8E5DF] bg-white px-3.5 py-2 text-xs font-semibold text-[#20232B] shadow-2xs focus:border-[#5276D8] focus:outline-none sm:w-52"
            />

            <button
              type="button"
              onClick={handleSaveCalendar}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5276D8] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#20232B] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? 'SAVING...' : 'SAVE CALENDAR'}
            </button>

            <button
              type="button"
              onClick={() => setYearPreviewOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#20232B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-xs ring-1 ring-[#C5A46D]/50 transition-all hover:-translate-y-0.5 hover:bg-[#5276D8]"
            >
              <Eye className="h-4 w-4 text-[#C5A46D]" />
              PREVIEW MY COMPLETE YEAR
            </button>
          </div>
        </motion.div>

        {/* Status Toast Banner */}
        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="status"
              className="flex items-start justify-between gap-3 rounded-xl border border-[#5276D8]/30 bg-[#EEF2FC] px-4 py-3 text-xs font-medium text-[#20232B]"
            >
              <span className="flex min-w-0 flex-1 items-start gap-2 break-words">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5276D8]" />
                <span className="min-w-0 break-all sm:break-words">{statusMessage}</span>
              </span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="shrink-0 text-[11px] font-semibold text-[#5276D8] hover:underline"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Year Selection & Search Bar */}
        <div className="no-print">
          <YearSelectorBar
            selectedYear={selectedYear}
            isLeapYear={yearCalendar.isLeapYear}
            totalDays={yearCalendar.totalDays}
            onSelectYear={setSelectedYear}
          />
        </div>

        {/* Main Studio Grid */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Studio Column */}
          <div className="no-print min-w-0 space-y-6 lg:col-span-5">
            <PersonalizeCalendarPanel
              selectedYear={selectedYear}
              selectedMonthIndex={selectedMonthIndex}
              months={yearCalendar.months}
              appliedPhoto={activeAppliedPhoto}
              stagedUpload={stagedUpload}
              isAnalyzing={isAnalyzing}
              onSelectYear={setSelectedYear}
              onSelectMonth={setSelectedMonthIndex}
              onStageUpload={setStagedUpload}
              onClearStaged={() => setStagedUpload(null)}
              onAddToCalendar={handleAddToCalendar}
              onRemoveApplied={handleRemoveApplied}
              onOpenPreview={(src) => setPreviewModalSource(src)}
              onOpenCrop={(src) => setCropModalSource(src)}
            />

            {/* Quick Switch Month Pills */}
            <section className="rounded-2xl border border-[#DCE3EE] bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-base font-bold text-[#0B1528]">
                  Quick Switch Month ({selectedYear})
                </h2>
                <span className="text-[11px] font-medium text-[#5F6C82]">
                  {yearCustomizedCount}/12 customized
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {yearCalendar.months.map((m) => {
                  const key = getMonthKey(selectedYear, m.monthIndex);
                  const active = m.monthIndex === selectedMonthIndex;
                  const hasPhoto = Boolean(monthlyPhotos[key]);
                  const hasCustom = Boolean(monthlyCustomizations[key]);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedMonthIndex(m.monthIndex)}
                      className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-all ${
                        active
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0B1528] ring-1 ring-[#1D4ED8]/30'
                          : 'border-[#E6EBF2] bg-[#F8FAFC] text-[#5F6C82] hover:border-[#CBD5E1] hover:bg-white hover:text-[#0B1528]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span
                          className={`text-[10px] font-bold tracking-wider ${
                            active ? 'text-[#1D4ED8]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {m.shortName}
                        </span>
                        {hasPhoto || hasCustom ? (
                          <ImageIcon
                            className="h-3 w-3 text-[#C8A24D]"
                            aria-label={`Customized ${key}`}
                          />
                        ) : (
                          <span className="text-[10px] font-medium text-[#94A3B8]">
                            {m.daysInMonth}d
                          </span>
                        )}
                      </div>
                      <span className="mt-0.5 text-xs font-semibold">{m.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Studio Column: Preview + Independent Customization + Analysis */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <section className="studio-card rounded-3xl p-5 sm:p-7">
              <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5276D8]">
                    Calendar Preview · {activeMonthKey}
                  </span>
                  <h2 className="mt-0.5 font-serif text-xl font-bold text-[#20232B]">
                    {selectedMonth.name} {selectedYear} — Landscape Preview
                  </h2>
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                    activeDynamicTheme
                      ? 'border-[#5276D8]/35 bg-[#EEF2FC] text-[#5276D8]'
                      : 'border-[#C5A46D]/45 bg-[#F7F1E5] text-[#8E6D23]'
                  }`}
                >
                  {activeDynamicTheme
                    ? `${activeDynamicTheme.label} (${activeMonthKey})`
                    : `Live ${selectedMonth.daysInMonth}-Day`}
                </span>
              </div>

              <div className="print-only-calendar">
                <LandscapeCalendarCard
                  month={selectedMonth.name}
                  year={selectedYear}
                  tagline={activeSubtitle}
                  imageUrl={activeAppliedPhoto ? activeAppliedPhoto.imageUrl : null}
                  motif={activeDynamicTheme?.motif ?? 'sun'}
                  daysInMonth={selectedMonth.daysInMonth}
                  firstDayMonIndex={selectedMonth.firstDayMonIndex}
                  palette={DEFAULT_CREATE_PREVIEW_PALETTE}
                  dynamicTheme={activeDynamicTheme}
                  bottomLayout={activeBottomLayout}
                  showDecorations={activeShowDecorations}
                />
              </div>

              {/* Part 9 & 10: Download Calendar & Direct Print Bar */}
              <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E6EBF2] pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadMonthPng}
                    disabled={isExportingPng}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1528] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5 text-[#D8B768]" />
                    {isExportingPng
                      ? 'Exporting PNG...'
                      : `Download PNG (${selectedMonth.name}_${selectedYear}.png)`}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadYearPdf}
                    disabled={Boolean(pdfProgress)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0B1528] disabled:opacity-60"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    {pdfProgress
                      ? `Building PDF (${pdfProgress})...`
                      : `DOWNLOAD CALENDAR (${selectedYear} PDF)`}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrintModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white"
                  >
                    <FileDown className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    Selected Months PDF
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePrintCalendar}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0B1528] bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1528] shadow-xs transition-all hover:bg-[#0B1528] hover:text-white"
                >
                  <Printer className="h-4 w-4 text-[#1D4ED8]" />
                  PRINT CALENDAR
                </button>
              </div>
            </section>

            {/* Part 7: Independent Per-Month Customization Panel */}
            <div className="no-print">
            <MonthCustomizationPanel
              monthLabel={`${selectedMonth.name} ${selectedYear}`}
              monthKey={activeMonthKey}
              hasAppliedPhoto={Boolean(activeAppliedPhoto)}
              effectiveTheme={activeDynamicTheme}
              customization={activeCustomization}
              defaultSubtitle={defaultSubtitleForActiveMonth}
              bottomLayout={activeBottomLayout}
              showDecorations={activeShowDecorations}
              onChangeTheme={handleChangeTheme}
              onChangeSubtitle={handleChangeSubtitle}
              onChangeColor={handleChangeColor}
              onChangeFont={handleChangeFont}
              onToggleDecorations={handleToggleDecorations}
              onChangeLayout={handleChangeLayout}
              onReplaceImage={handleTriggerReplaceImage}
              onRemoveImage={() => handleRemoveApplied(activeMonthKey)}
              onResetDesign={handleResetDesign}
            />

            {/* Part 4: Image Analysis & Detected Theme */}
            {activeAppliedPhoto?.analysis && (
              <ImageAnalysisCard
                monthLabel={`${selectedMonth.name} ${selectedYear}`}
                monthKey={activeMonthKey}
                analysis={activeAppliedPhoto.analysis}
                onChangeTheme={handleChangeTheme}
              />
            )}
            </div>
          </div>
        </div>

        {/* Complete 12-Month Responsive Annual Grid */}
        <div className="no-print">
          <YearCalendarGrid
            year={selectedYear}
            months={yearCalendar.months}
            selectedMonthIndex={selectedMonthIndex}
            monthlyPhotos={monthlyPhotos}
            monthlyCustomizations={monthlyCustomizations}
            onSelectMonth={setSelectedMonthIndex}
          />
        </div>
      </div>

      {/* Preview Image Modal */}
      <ImagePreviewModal
        isOpen={Boolean(previewTarget)}
        imageUrl={previewTarget?.imageUrl ?? null}
        fileName={previewTarget?.fileName ?? ''}
        label={previewTarget?.label ?? ''}
        subtitle={previewTarget?.subtitle}
        onClose={() => setPreviewModalSource(null)}
      />

      {/* Crop Image Modal */}
      <ImageCropModal
        isOpen={Boolean(cropTarget)}
        imageUrl={cropTarget?.imageUrl ?? null}
        fileName={cropTarget?.fileName ?? ''}
        onCancel={() => setCropModalSource(null)}
        onApplyCrop={handleApplyCrop}
      />

      {/* Part 8: Complete Year Preview Modal */}
      <CompleteYearPreviewModal
        isOpen={yearPreviewOpen}
        year={selectedYear}
        months={yearCalendar.months}
        monthlyPhotos={monthlyPhotos}
        monthlyCustomizations={monthlyCustomizations}
        onClose={() => setYearPreviewOpen(false)}
        onEditMonth={(monthIdx) => setSelectedMonthIndex(monthIdx)}
        onOpenPrint={() => {
          setYearPreviewOpen(false);
          setPrintModalOpen(true);
        }}
      />

      {/* Direct Calendar Printing System Modal */}
      <PrintCalendarModal
        isOpen={printModalOpen}
        year={selectedYear}
        activeMonthIndex={selectedMonthIndex}
        months={yearCalendar.months}
        monthlyPhotos={monthlyPhotos}
        monthlyCustomizations={monthlyCustomizations}
        onClose={() => setPrintModalOpen(false)}
      />
    </div>
  );
};
