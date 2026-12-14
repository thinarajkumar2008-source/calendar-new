import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Info,
  Palette,
  RefreshCw,
  ScanEye,
  Sparkles,
} from 'lucide-react';
import { ImageAnalysisResult, ThemeId } from '../types/calendar';
import { THEME_PRESETS } from '../data/themePresets';

interface ImageAnalysisCardProps {
  monthLabel: string;
  monthKey: string;
  analysis: ImageAnalysisResult;
  onChangeTheme: (themeId: ThemeId) => void;
}

export const ImageAnalysisCard: React.FC<ImageAnalysisCardProps> = ({
  monthLabel,
  monthKey,
  analysis,
  onChangeTheme,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleSelect = (themeId: ThemeId) => {
    onChangeTheme(themeId);
    setPickerOpen(false);
  };

  return (
    <section
      aria-label="Image Analysis and Detected Theme"
      className="rounded-2xl border border-[#DCE3EE] bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6EBF2] pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768] shadow-xs">
            <ScanEye className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1D4ED8]">
                Image Analysis · {monthLabel} ({monthKey})
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  analysis.source === 'vision-ai'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-[#F9F3E3] text-[#8E6D23] ring-1 ring-[#C8A24D]/40'
                }`}
              >
                {analysis.source === 'vision-ai'
                  ? 'Vision AI'
                  : 'Color & Preset Fallback'}
              </span>
            </div>
            <h3 className="mt-1 font-serif text-2xl font-bold text-[#0B1528]">
              Detected Theme:{' '}
              <span className="text-[#1D4ED8]">
                {analysis.detectedThemeLabel}
              </span>
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPickerOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#0B1528] bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B1528] transition-colors hover:bg-[#0B1528] hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          CHANGE DETECTED THEME
        </button>
      </div>

      {/* Expandable Theme Preset Picker */}
      <AnimatePresence>
        {pickerOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-2xl border border-[#1D4ED8]/25 bg-[#F8FAFC] p-4">
              <p className="mb-3 text-xs font-semibold text-[#0B1528]">
                Choose the correct theme for {monthLabel}:
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {THEME_PRESETS.map((preset) => {
                  const isCurrent = preset.id === analysis.themeId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelect(preset.id)}
                      className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                        isCurrent
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] ring-1 ring-[#1D4ED8]/30'
                          : 'border-[#DCE3EE] bg-white hover:border-[#C8A24D]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span
                          className="h-3 w-3 rounded-full ring-1 ring-black/10"
                          style={{ backgroundColor: preset.samplePalette.titleColor }}
                        />
                        {isCurrent && (
                          <Check className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        )}
                      </div>
                      <span className="mt-1.5 text-[11px] font-bold text-[#0B1528]">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dominant Colors */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
          <Palette className="h-3.5 w-3.5 text-[#1D4ED8]" />
          Dominant Colors
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {analysis.dominantColors.map((color) => (
            <div
              key={`${color.name}-${color.hex}`}
              className="flex items-center gap-2.5 rounded-xl border border-[#E6EBF2] bg-[#F8FAFC] p-2.5"
            >
              <span
                className="h-8 w-8 shrink-0 rounded-lg shadow-inner ring-1 ring-black/10"
                style={{ backgroundColor: color.hex }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#0B1528]">
                  {color.name}
                </p>
                <p className="font-mono text-[10px] text-[#5F6C82]">
                  {color.hex} · {color.percentage}%
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analysis Attributes Grid */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E6EBF2] bg-[#F8FAFC] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            Main Subject
          </p>
          <p className="mt-1 text-xs font-medium text-[#0B1528]">
            {analysis.mainSubject}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6EBF2] bg-[#F8FAFC] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            Visual Atmosphere
          </p>
          <p className="mt-1 text-xs font-medium text-[#0B1528]">
            {analysis.atmosphere}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6EBF2] bg-[#F8FAFC] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            Background
          </p>
          <p className="mt-1 text-xs font-medium text-[#0B1528]">
            {analysis.background}
          </p>
        </div>

        <div className="rounded-xl border border-[#E6EBF2] bg-[#F8FAFC] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            Objects
          </p>
          <p className="mt-1 text-xs font-medium text-[#0B1528]">
            {analysis.objects.length > 0
              ? analysis.objects.join(', ')
              : 'Not detected without Vision AI backend'}
          </p>
        </div>
      </div>

      {/* Honest Analysis Note */}
      <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#C8A24D]/35 bg-[#F9F3E3]/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#5F4B1E]">
        {analysis.source === 'vision-ai' ? (
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A24D]" />
        ) : (
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A24D]" />
        )}
        <span>{analysis.confidenceNote}</span>
      </div>
    </section>
  );
};
