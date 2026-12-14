import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckSquare,
  FileDown,
  FileText,
  Info,
  Printer,
  Square,
  X,
} from 'lucide-react';
import { GeneratedMonth } from '../utils/calendarGenerator';
import { MonthCustomization, MonthPhotoEntry } from '../types/calendar';
import { getMonthKey } from '../utils/monthKey';
import { resolveMonthTheme } from '../utils/dynamicThemeGenerator';
import { getThemePresetById } from '../data/themePresets';
import { DEFAULT_CREATE_PREVIEW_PALETTE } from '../data/sampleCalendars';
import { LandscapeCalendarCard } from './LandscapeCalendarCard';
import {
  PrintMode,
  PrintOrientation,
  PrintPaperSize,
  applyPrintPageStyle,
  getPaperDimensions,
  waitForPrintAssets,
} from '../utils/printHelper';
import { downloadSelectedMonthsPdf } from '../utils/calendarExporter';

interface PrintCalendarModalProps {
  isOpen: boolean;
  year: number;
  activeMonthIndex: number;
  months: GeneratedMonth[];
  monthlyPhotos: Record<string, MonthPhotoEntry>;
  monthlyCustomizations: Record<string, MonthCustomization>;
  onClose: () => void;
}

const PAPER_SIZES: PrintPaperSize[] = ['A4', 'A3', 'Letter'];

export const PrintCalendarModal: React.FC<PrintCalendarModalProps> = ({
  isOpen,
  year,
  activeMonthIndex,
  months,
  monthlyPhotos,
  monthlyCustomizations,
  onClose,
}) => {
  const [step, setStep] = useState<'options' | 'preview'>('options');
  const [printMode, setPrintMode] = useState<PrintMode>('individual');
  const [individualMonthIndex, setIndividualMonthIndex] = useState<number>(activeMonthIndex);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([activeMonthIndex]);
  const [paperSize, setPaperSize] = useState<PrintPaperSize>('A4');
  const [orientation, setOrientation] = useState<PrintOrientation>('landscape');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isPreparingPrint, setIsPreparingPrint] = useState<boolean>(false);
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);

  const printRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('options');
      setIndividualMonthIndex(activeMonthIndex);
      setSelectedIndices([activeMonthIndex]);
      setValidationError(null);
      setIsPreparingPrint(false);
    }
  }, [isOpen, activeMonthIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPreparingPrint) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isPreparingPrint, onClose]);

  // Keep dynamic @page rule synced with selected paper size & orientation
  useEffect(() => {
    if (isOpen) {
      applyPrintPageStyle(paperSize, orientation);
    }
  }, [isOpen, paperSize, orientation]);

  const monthsToPrint: GeneratedMonth[] = useMemo(() => {
    if (printMode === 'individual') {
      const m = months[individualMonthIndex];
      return m ? [m] : [];
    }
    if (printMode === 'selected') {
      return [...selectedIndices]
        .sort((a, b) => a - b)
        .map((idx) => months[idx])
        .filter(Boolean);
    }
    return months;
  }, [printMode, individualMonthIndex, selectedIndices, months]);

  const paperDims = getPaperDimensions(paperSize, orientation);

  const toggleMonthCheckbox = (monthIdx: number) => {
    setValidationError(null);
    setSelectedIndices((prev) =>
      prev.includes(monthIdx)
        ? prev.filter((i) => i !== monthIdx)
        : [...prev, monthIdx].sort((a, b) => a - b)
    );
  };

  const handleSelectAll = () => {
    setValidationError(null);
    setSelectedIndices(months.map((m) => m.monthIndex));
  };

  const handleClearSelection = () => {
    setSelectedIndices([]);
  };

  const handleProceedToPreview = (modeOverride?: PrintMode) => {
    const modeToUse = modeOverride ?? printMode;
    if (modeOverride) {
      setPrintMode(modeOverride);
    }

    if (modeToUse === 'selected' && selectedIndices.length === 0) {
      setValidationError('Please select at least one month to print.');
      return;
    }

    setValidationError(null);
    setStep('preview');
  };

  const resolveMonthVisuals = (month: GeneratedMonth) => {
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
      theme,
      subtitle,
      bottomLayout: customization?.bottomLayout ?? 'ribbon',
      showDecorations: customization?.showDecorations ?? true,
    };
  };

  const handleDownloadSelectionPdf = async () => {
    if (monthsToPrint.length === 0) {
      setValidationError('Please select at least one month to export.');
      return;
    }
    if (pdfProgress) return;
    setValidationError(null);
    setPdfProgress(`1/${monthsToPrint.length}`);
    try {
      await downloadSelectedMonthsPdf(
        year,
        monthsToPrint,
        monthlyPhotos,
        monthlyCustomizations,
        undefined,
        (current, total) => setPdfProgress(`${current}/${total}`)
      );
    } finally {
      setPdfProgress(null);
    }
  };

  const handleConfirmAndPrint = async () => {
    if (monthsToPrint.length === 0) {
      setValidationError('Please select at least one month to print.');
      setStep('options');
      return;
    }

    setIsPreparingPrint(true);
    try {
      applyPrintPageStyle(paperSize, orientation);
      // Allow portal DOM to flush before waiting on images
      await new Promise((r) => setTimeout(r, 80));
      await waitForPrintAssets(printRootRef.current);

      const cleanup = () => {
        document.body.classList.remove('calendra-printing-active');
        window.removeEventListener('afterprint', cleanup);
        setIsPreparingPrint(false);
      };

      window.addEventListener('afterprint', cleanup);
      document.body.classList.add('calendra-printing-active');
      window.print();

      // Safety fallback in case a browser doesn't fire afterprint cleanly
      window.setTimeout(() => {
        document.body.classList.remove('calendra-printing-active');
        setIsPreparingPrint(false);
      }, 1500);
    } catch {
      document.body.classList.remove('calendra-printing-active');
      setIsPreparingPrint(false);
    }
  };

  const individualMonth = months[individualMonthIndex] ?? months[0];
  const selectedMonthsSummary =
    monthsToPrint.length === 12
      ? `All 12 Months (${year})`
      : monthsToPrint.map((m) => m.name).join(', ');

  return (
    <>
      {/* Screen Modal UI */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0B1528]/70 p-3 backdrop-blur-xs sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label="Print Calendar Options and Preview"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#DCE3EE] bg-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EBF2] bg-white px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768]">
                    <Printer className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1D4ED8]">
                      Direct Calendar Printing · {step === 'options' ? 'Step 1 of 2' : 'Step 2 of 2'}
                    </span>
                    <h2 className="font-serif text-xl font-bold text-[#0B1528] sm:text-2xl">
                      {step === 'options' ? 'Print Calendar Options' : 'Print Preview'}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close print dialog"
                  className="rounded-lg p-2 text-[#5F6C82] transition-colors hover:bg-[#F4F6F9] hover:text-[#0B1528]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto bg-[#F4F6F9] p-5 sm:p-6">
                {step === 'options' ? (
                  <div className="space-y-6">
                    {/* 3 Print Mode Tabs */}
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        {
                          id: 'individual' as const,
                          title: 'Print Individual Month',
                          desc: 'Print one chosen month on a single sheet.',
                        },
                        {
                          id: 'selected' as const,
                          title: 'Print Selected Months',
                          desc: 'Pick any combination of months with checkboxes.',
                        },
                        {
                          id: 'year' as const,
                          title: 'Print Complete Year',
                          desc: `Print all 12 months of ${year} (12 pages).`,
                        },
                      ].map((opt) => {
                        const active = printMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setPrintMode(opt.id);
                              setValidationError(null);
                            }}
                            className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                              active
                                ? 'border-[#1D4ED8] bg-white shadow-sm ring-2 ring-[#1D4ED8]/20'
                                : 'border-[#DCE3EE] bg-white/80 hover:border-[#C8A24D]'
                            }`}
                          >
                            <span className="font-serif text-base font-bold text-[#0B1528]">
                              {opt.title}
                            </span>
                            <span className="mt-1 text-xs text-[#5F6C82]">
                              {opt.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Mode Configuration Card */}
                    <div className="rounded-2xl border border-[#DCE3EE] bg-white p-5 shadow-xs">
                      {printMode === 'individual' && (
                        <div className="space-y-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
                                Year
                              </span>
                              <div className="rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0B1528]">
                                {year}
                              </div>
                            </div>
                            <label className="space-y-1.5">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
                                Month
                              </span>
                              <select
                                aria-label="Select month to print"
                                value={individualMonthIndex}
                                onChange={(e) => setIndividualMonthIndex(Number(e.target.value))}
                                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-semibold text-[#0B1528] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                              >
                                {months.map((m) => (
                                  <option key={m.monthIndex} value={m.monthIndex}>
                                    {m.name} {year}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleProceedToPreview('individual')}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1528] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#1D4ED8]"
                          >
                            <Printer className="h-4 w-4 text-[#D8B768]" />
                            PRINT {individualMonth.name.toUpperCase()} {year}
                          </button>
                        </div>
                      )}

                      {printMode === 'selected' && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[#0B1528]">
                              Select months to print ({selectedIndices.length}/12 selected):
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleSelectAll}
                                className="rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-semibold text-[#0B1528] hover:border-[#1D4ED8]/50 hover:bg-white"
                              >
                                Select All
                              </button>
                              <button
                                type="button"
                                onClick={handleClearSelection}
                                className="rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-semibold text-[#5F6C82] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              >
                                Clear Selection
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                            {months.map((m) => {
                              const checked = selectedIndices.includes(m.monthIndex);
                              const key = getMonthKey(year, m.monthIndex);
                              const hasPhoto = Boolean(monthlyPhotos[key]);
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  role="checkbox"
                                  aria-checked={checked}
                                  onClick={() => toggleMonthCheckbox(m.monthIndex)}
                                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                                    checked
                                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0B1528]'
                                      : 'border-[#E6EBF2] bg-[#F8FAFC] text-[#5F6C82] hover:border-[#CBD5E1] hover:bg-white'
                                  }`}
                                >
                                  {checked ? (
                                    <CheckSquare className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                                  ) : (
                                    <Square className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                                  )}
                                  <span className="truncate">{m.name}</span>
                                  {hasPhoto && (
                                    <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#C8A24D]" title="Has photo" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {validationError && (
                            <div
                              role="alert"
                              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                            >
                              <AlertCircle className="h-4 w-4 shrink-0" />
                              {validationError}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleProceedToPreview('selected')}
                              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1528] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#1D4ED8]"
                            >
                              <Printer className="h-4 w-4 text-[#D8B768]" />
                              Print Selected Months
                            </button>

                            <button
                              type="button"
                              onClick={handleDownloadSelectionPdf}
                              disabled={Boolean(pdfProgress)}
                              className="inline-flex items-center gap-2 rounded-xl border border-[#1D4ED8] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] disabled:opacity-60"
                            >
                              <FileDown className="h-4 w-4" />
                              {pdfProgress
                                ? `Building PDF (${pdfProgress})...`
                                : 'Download Selected PDF'}
                            </button>
                          </div>
                        </div>
                      )}

                      {printMode === 'year' && (
                        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                              <CalendarDays className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="font-serif text-lg font-bold text-[#0B1528]">
                                Complete {year} Calendar — 12 Pages
                              </h3>
                              <p className="text-xs text-[#5F6C82]">
                                Each month (January to December) will print on its own separate page with its photo and theme.
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleProceedToPreview('year')}
                            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0B1528] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#1D4ED8]"
                          >
                            <Printer className="h-4 w-4 text-[#D8B768]" />
                            PRINT ALL 12 MONTHS
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Paper Size & Orientation Settings */}
                    <div className="rounded-2xl border border-[#DCE3EE] bg-white p-5 shadow-xs">
                      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#5F6C82]">
                        <FileText className="h-4 w-4 text-[#1D4ED8]" />
                        Paper Size &amp; Orientation
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="mb-1.5 text-[11px] font-semibold text-[#0B1528]">
                            Paper Size
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {PAPER_SIZES.map((size) => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => setPaperSize(size)}
                                className={`rounded-xl py-2 text-xs font-semibold transition-all ${
                                  paperSize === size
                                    ? 'bg-[#0B1528] text-white ring-1 ring-[#C8A24D]/50'
                                    : 'border border-[#DCE3EE] bg-[#F8FAFC] text-[#5F6C82] hover:bg-white'
                                }`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="mb-1.5 text-[11px] font-semibold text-[#0B1528]">
                            Orientation
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {(['landscape', 'portrait'] as const).map((orient) => (
                              <button
                                key={orient}
                                type="button"
                                onClick={() => setOrientation(orient)}
                                className={`rounded-xl py-2 text-xs font-semibold capitalize transition-all ${
                                  orientation === orient
                                    ? 'bg-[#1D4ED8] text-white'
                                    : 'border border-[#DCE3EE] bg-[#F8FAFC] text-[#5F6C82] hover:bg-white'
                                }`}
                              >
                                {orient}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Background Graphics Tip */}
                      <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#C8A24D]/35 bg-[#F9F3E3]/65 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#5F4B1E]">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A24D]" />
                        <span>
                          For full theme colors and washes, please enable{' '}
                          <strong className="font-semibold text-[#0B1528]">
                            Background graphics
                          </strong>{' '}
                          in your browser&apos;s print settings.
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Step 2: Live Print Preview */
                  <div className="space-y-5">
                    {/* Preview Metadata Strip */}
                    <div className="grid gap-3 rounded-2xl border border-[#DCE3EE] bg-white p-4 text-xs shadow-xs sm:grid-cols-4">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
                          Selected Months
                        </p>
                        <p className="mt-0.5 font-semibold text-[#0B1528]">
                          {selectedMonthsSummary}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
                          Number of Pages
                        </p>
                        <p className="mt-0.5 font-semibold text-[#1D4ED8]">
                          {monthsToPrint.length} {monthsToPrint.length === 1 ? 'page' : 'pages'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
                          Paper Size
                        </p>
                        <p className="mt-0.5 font-semibold text-[#0B1528]">
                          {paperSize}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
                          Orientation
                        </p>
                        <p className="mt-0.5 font-semibold capitalize text-[#0B1528]">
                          {orientation}
                        </p>
                      </div>
                    </div>

                    {/* Paper-Proportioned Page Previews */}
                    <div className="grid gap-5 md:grid-cols-2">
                      {monthsToPrint.map((month, idx) => {
                        const visuals = resolveMonthVisuals(month);
                        return (
                          <div
                            key={`preview-${visuals.monthKey}`}
                            className="flex flex-col gap-2"
                          >
                            <div className="flex items-center justify-between text-[11px] font-semibold text-[#5F6C82]">
                              <span>
                                Page {idx + 1} · {month.name} {year}
                              </span>
                              <span className="font-mono text-[10px] text-[#1D4ED8]">
                                {paperDims.label}
                              </span>
                            </div>

                            <div
                              className="flex w-full items-center justify-center overflow-hidden rounded-xl border border-[#CBD5E1] bg-white p-3 shadow-md"
                              style={{
                                aspectRatio: `${paperDims.widthMm} / ${paperDims.heightMm}`,
                              }}
                            >
                              <LandscapeCalendarCard
                                month={month.name}
                                year={year}
                                tagline={visuals.subtitle}
                                imageUrl={visuals.photo?.imageUrl ?? null}
                                motif={visuals.theme?.motif ?? 'sun'}
                                daysInMonth={month.daysInMonth}
                                firstDayMonIndex={month.firstDayMonIndex}
                                palette={DEFAULT_CREATE_PREVIEW_PALETTE}
                                dynamicTheme={visuals.theme}
                                bottomLayout={visuals.bottomLayout}
                                showDecorations={visuals.showDecorations}
                                compact
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-start gap-2 rounded-xl border border-[#C8A24D]/35 bg-[#F9F3E3]/70 px-3.5 py-2.5 text-[11px] text-[#5F4B1E]">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A24D]" />
                      <span>
                        Each calendar prints on its own separate page. Remember to turn on{' '}
                        <strong className="font-semibold text-[#0B1528]">
                          Background graphics
                        </strong>{' '}
                        in your print dialog for exact colors and atmosphere washes.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EBF2] bg-white px-5 py-3.5 sm:px-6">
                {step === 'options' ? (
                  <>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl border border-[#DCE3EE] bg-white px-4 py-2 text-xs font-semibold text-[#5F6C82] hover:bg-[#F4F6F9] hover:text-[#0B1528]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProceedToPreview()}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#0B1528]"
                    >
                      Preview ({monthsToPrint.length}{' '}
                      {monthsToPrint.length === 1 ? 'Page' : 'Pages'})
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setStep('options')}
                      disabled={isPreparingPrint}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#0B1528] hover:bg-[#F4F6F9] disabled:opacity-50"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      BACK TO EDIT
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleDownloadSelectionPdf}
                        disabled={Boolean(pdfProgress) || isPreparingPrint}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#1D4ED8] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF] disabled:opacity-60"
                      >
                        <FileDown className="h-4 w-4" />
                        {pdfProgress
                          ? `PDF (${pdfProgress})...`
                          : monthsToPrint.length === 12
                            ? `Download ${year} PDF`
                            : `Download ${monthsToPrint.length}-Page PDF`}
                      </button>

                      <button
                        type="button"
                        onClick={handleConfirmAndPrint}
                        disabled={isPreparingPrint}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0B1528] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-sm ring-1 ring-[#C8A24D]/50 transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                      >
                        <Printer className="h-4 w-4 text-[#D8B768]" />
                        {isPreparingPrint
                          ? 'PREPARING PAGES...'
                          : 'CONFIRM AND PRINT'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Off-Screen Portal Container Rendered Exclusively During Native Browser Printing */}
      {isOpen &&
        createPortal(
          <div id="calendra-print-root" ref={printRootRef} aria-hidden="true">
            {monthsToPrint.map((month) => {
              const visuals = resolveMonthVisuals(month);
              return (
                <div
                  key={`print-page-${visuals.monthKey}`}
                  className="calendra-print-page"
                  style={{
                    width: `${paperDims.widthMm}mm`,
                    height: `${paperDims.heightMm}mm`,
                  }}
                >
                  <div className="calendra-print-card-wrap">
                    <LandscapeCalendarCard
                      month={month.name}
                      year={year}
                      tagline={visuals.subtitle}
                      imageUrl={visuals.photo?.imageUrl ?? null}
                      motif={visuals.theme?.motif ?? 'sun'}
                      daysInMonth={month.daysInMonth}
                      firstDayMonIndex={month.firstDayMonIndex}
                      palette={DEFAULT_CREATE_PREVIEW_PALETTE}
                      dynamicTheme={visuals.theme}
                      bottomLayout={visuals.bottomLayout}
                      showDecorations={visuals.showDecorations}
                    />
                  </div>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};
