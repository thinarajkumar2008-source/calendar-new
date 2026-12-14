import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crop,
  Eye,
  ImagePlus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { AVAILABLE_YEARS } from '../data/sampleCalendars';
import { GeneratedMonth } from '../utils/calendarGenerator';
import { MonthPhotoEntry, StagedUpload } from '../types/calendar';
import {
  getMonthKey,
  isSupportedImageFile,
  readFileAsDataUrl,
} from '../utils/monthKey';

interface PersonalizeCalendarPanelProps {
  selectedYear: number;
  selectedMonthIndex: number;
  months: GeneratedMonth[];
  appliedPhoto: MonthPhotoEntry | undefined;
  stagedUpload: StagedUpload | null;
  isAnalyzing?: boolean;
  onSelectYear: (year: number) => void;
  onSelectMonth: (monthIndex: number) => void;
  onStageUpload: (upload: StagedUpload) => void;
  onClearStaged: () => void;
  onAddToCalendar: () => void;
  onRemoveApplied: (monthKey: string) => void;
  onOpenPreview: (source: 'staged' | 'applied') => void;
  onOpenCrop: (source: 'staged' | 'applied') => void;
}

export const PersonalizeCalendarPanel: React.FC<PersonalizeCalendarPanelProps> = ({
  selectedYear,
  selectedMonthIndex,
  months,
  appliedPhoto,
  stagedUpload,
  isAnalyzing = false,
  onSelectYear,
  onSelectMonth,
  onStageUpload,
  onClearStaged,
  onAddToCalendar,
  onRemoveApplied,
  onOpenPreview,
  onOpenCrop,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selectedMonth = months[selectedMonthIndex];
  const monthKey = getMonthKey(selectedYear, selectedMonthIndex);

  const dropdownYears = useMemo(() => {
    const set = new Set<number>(AVAILABLE_YEARS);
    set.add(selectedYear);
    return Array.from(set).sort((a, b) => a - b);
  }, [selectedYear]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset input value so re-selecting the same file triggers onChange cleanly
    event.target.value = '';
    if (!file) return;

    if (!isSupportedImageFile(file)) {
      setUploadError('Unsupported file type. Please choose a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    try {
      setUploadError(null);
      const dataUrl = await readFileAsDataUrl(file);
      onStageUpload({
        imageUrl: dataUrl,
        originalImageUrl: dataUrl,
        fileName: file.name,
        mimeType: file.type || 'image/jpeg',
      });
    } catch {
      setUploadError('Could not read the selected photograph. Please try another file.');
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <section
      aria-label="Personalize Your Calendar"
      className="rounded-2xl border border-[#DCE3EE] bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E6EBF2] pb-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1D4ED8]">
            Monthly Photo Assignment
          </span>
          <h2 className="mt-0.5 font-serif text-xl font-bold tracking-wide text-[#0B1528]">
            PERSONALIZE YOUR CALENDAR.
          </h2>
        </div>
        <span className="rounded-full border border-[#C8A24D]/45 bg-[#F9F3E3] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#8E6D23]">
          ID: {monthKey}
        </span>
      </div>

      {/* 1. Year Dropdown & 2. Month Dropdown */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            1. Year Dropdown
          </span>
          <select
            aria-label="Year Dropdown"
            value={selectedYear}
            onChange={(e) => onSelectYear(Number(e.target.value))}
            className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 text-sm font-semibold text-[#0B1528] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          >
            {dropdownYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            2. Month Dropdown
          </span>
          <select
            aria-label="Month Dropdown"
            value={selectedMonthIndex}
            onChange={(e) => onSelectMonth(Number(e.target.value))}
            className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 text-sm font-semibold text-[#0B1528] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          >
            {months.map((m) => (
              <option key={m.monthIndex} value={m.monthIndex}>
                {m.name} ({getMonthKey(selectedYear, m.monthIndex)})
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 3. Choose Image */}
      <div className="mt-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
          3. Choose Image
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          id="calendra-photo-upload"
        />

        {!stagedUpload ? (
          <button
            type="button"
            onClick={triggerFilePicker}
            className="mt-1.5 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-5 py-6 text-center transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/45"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1D4ED8] shadow-xs ring-1 ring-[#DCE3EE]">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-sm font-semibold text-[#0B1528]">
              Choose Image
            </p>
            <p className="mt-1 text-xs text-[#5F6C82]">
              Supports JPG, JPEG, PNG, and WEBP · Staged before applying
            </p>
          </button>
        ) : (
          /* 4. Staged Image Preview (Not Applied Automatically!) */
          <div className="mt-1.5 rounded-2xl border border-[#1D4ED8]/35 bg-[#EFF6FF]/40 p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1D4ED8]">
                <ImagePlus className="h-3.5 w-3.5" />
                4. Image Preview — Ready to Apply
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#8E6D23] ring-1 ring-[#C8A24D]/40">
                Not Applied Yet
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#DCE3EE] bg-white">
              <img
                src={stagedUpload.imageUrl}
                alt={`Preview of ${stagedUpload.fileName}`}
                className="aspect-[16/8.6] w-full object-cover"
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-semibold text-[#0B1528]">
                {stagedUpload.fileName}
              </span>
              <span className="shrink-0 text-[11px] text-[#5F6C82]">
                Target: {selectedMonth.name} {selectedYear}
              </span>
            </div>

            {/* Staged Image Management Actions */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => onOpenPreview('staged')}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => onOpenCrop('staged')}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]"
              >
                <Crop className="h-3.5 w-3.5" />
                Crop
              </button>
              <button
                type="button"
                onClick={triggerFilePicker}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={onClearStaged}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        )}

        {uploadError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-600">
            {uploadError}
          </p>
        )}
      </div>

      {/* 5. ADD TO CALENDAR Button */}
      <button
        type="button"
        onClick={onAddToCalendar}
        disabled={!stagedUpload || isAnalyzing}
        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
          stagedUpload && !isAnalyzing
            ? 'bg-[#0B1528] text-white shadow-sm ring-1 ring-[#C8A24D]/55 hover:bg-[#1D4ED8]'
            : 'cursor-not-allowed bg-[#E6EBF2] text-[#94A3B8]'
        }`}
      >
        <Sparkles className={`h-4 w-4 text-[#D8B768] ${isAnalyzing ? 'animate-pulse' : ''}`} />
        {isAnalyzing ? 'ANALYZING PHOTOGRAPH...' : 'ADD TO CALENDAR'}
      </button>

      <p className="mt-2 text-center text-[11px] text-[#5F6C82]">
        Assigns the staged photograph exclusively to{' '}
        <span className="font-semibold text-[#0B1528]">
          {selectedMonth.name} {selectedYear} ({monthKey})
        </span>
        .
      </p>

      {/* Currently Applied Photograph Management for This Month */}
      {appliedPhoto && (
        <div className="mt-5 rounded-2xl border border-[#C8A24D]/45 bg-[#F9F3E3]/55 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1528]">
              <CheckCircle2 className="h-4 w-4 text-[#1D4ED8]" />
              Applied to {selectedMonth.name} {selectedYear}
            </span>
            <span className="font-mono text-[10px] font-semibold text-[#8E6D23]">
              {appliedPhoto.id}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-3">
            <img
              src={appliedPhoto.imageUrl}
              alt={`Applied to ${selectedMonth.name} ${selectedYear}`}
              className="h-12 w-20 shrink-0 rounded-lg object-cover ring-1 ring-[#C8A24D]/40"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0B1528]">
                {appliedPhoto.fileName}
              </p>
              <p className="text-[11px] text-[#5F6C82]">
                Stored independently for {appliedPhoto.id}
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => onOpenPreview('applied')}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Image
            </button>
            <button
              type="button"
              onClick={() => onOpenCrop('applied')}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]"
            >
              <Crop className="h-3.5 w-3.5" />
              Crop Image
            </button>
            <button
              type="button"
              onClick={triggerFilePicker}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#1D4ED8]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace Image
            </button>
            <button
              type="button"
              onClick={() => onRemoveApplied(appliedPhoto.id)}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#DCE3EE] bg-white px-2 py-1.5 text-[11px] font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Image
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
