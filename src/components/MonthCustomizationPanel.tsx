import React from 'react';
import {
  Palette,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import {
  CalendarBottomLayout,
  CustomColorOverrides,
  DynamicCalendarTheme,
  MonthCustomization,
  ThemeId,
} from '../types/calendar';
import { THEME_PRESETS } from '../data/themePresets';

interface MonthCustomizationPanelProps {
  monthLabel: string;
  monthKey: string;
  hasAppliedPhoto: boolean;
  effectiveTheme: DynamicCalendarTheme | null;
  customization: MonthCustomization | undefined;
  defaultSubtitle: string;
  bottomLayout: CalendarBottomLayout;
  showDecorations: boolean;
  onChangeTheme: (themeId: ThemeId) => void;
  onChangeSubtitle: (subtitle: string) => void;
  onChangeColor: (key: keyof CustomColorOverrides, value: string) => void;
  onChangeFont: (font: 'font-script' | 'font-serif') => void;
  onToggleDecorations: () => void;
  onChangeLayout: (layout: CalendarBottomLayout) => void;
  onReplaceImage: () => void;
  onRemoveImage: () => void;
  onResetDesign: () => void;
}

export const MonthCustomizationPanel: React.FC<MonthCustomizationPanelProps> = ({
  monthLabel,
  monthKey,
  hasAppliedPhoto,
  effectiveTheme,
  customization,
  defaultSubtitle,
  bottomLayout,
  showDecorations,
  onChangeTheme,
  onChangeSubtitle,
  onChangeColor,
  onChangeFont,
  onToggleDecorations,
  onChangeLayout,
  onReplaceImage,
  onRemoveImage,
  onResetDesign,
}) => {
  const activeSubtitle = customization?.customSubtitle ?? defaultSubtitle;
  const activeTitleColor =
    customization?.customColors?.titleColor ??
    effectiveTheme?.titleColor ??
    '#0B1528';
  const activeAccentPrimary =
    customization?.customColors?.accentPrimary ??
    effectiveTheme?.accentPrimary ??
    '#1D4ED8';
  const activeAccentSecondary =
    customization?.customColors?.accentSecondary ??
    effectiveTheme?.accentSecondary ??
    '#C8A24D';
  const activeMatBg =
    customization?.customColors?.matBg ?? effectiveTheme?.matBg ?? '#F7F8FA';
  const activeFont =
    customization?.titleFont ?? effectiveTheme?.titleFontClass ?? 'font-script';

  return (
    <section
      aria-label={`Independent Customization for ${monthLabel}`}
      className="rounded-2xl border border-[#DCE3EE] bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EBF2] pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768]">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1D4ED8]">
                Independent Month Studio
              </span>
              <span className="rounded-full bg-[#F9F3E3] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#8E6D23] ring-1 ring-[#C8A24D]/40">
                {monthKey}
              </span>
            </div>
            <h3 className="font-serif text-xl font-bold text-[#0B1528]">
              Customize {monthLabel}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReplaceImage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white hover:text-[#1D4ED8]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Replace Image
          </button>
          <button
            type="button"
            onClick={onRemoveImage}
            disabled={!hasAppliedPhoto}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3EE] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Image
          </button>
          <button
            type="button"
            onClick={onResetDesign}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B1528] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0B1528] transition-colors hover:bg-[#0B1528] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Design
          </button>
        </div>
      </div>

      {/* Change Theme Selector */}
      <div className="mt-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
          Change Theme ({monthKey} only)
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {THEME_PRESETS.map((preset) => {
            const isSelected = effectiveTheme?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeTheme(preset.id)}
                className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-all ${
                  isSelected
                    ? 'border-[#1D4ED8] bg-[#EFF6FF] ring-1 ring-[#1D4ED8]/30'
                    : 'border-[#E6EBF2] bg-[#F8FAFC] hover:border-[#C8A24D]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: preset.samplePalette.titleColor }}
                />
                <span className="mt-1 text-[10px] font-bold text-[#0B1528]">
                  {preset.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Edit Subtitle */}
      <div className="mt-4">
        <label
          htmlFor={`calendra-subtitle-${monthKey}`}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]"
        >
          <Type className="h-3.5 w-3.5 text-[#1D4ED8]" />
          Edit Subtitle
        </label>
        <input
          id={`calendra-subtitle-${monthKey}`}
          type="text"
          maxLength={90}
          value={activeSubtitle}
          onChange={(e) => onChangeSubtitle(e.target.value)}
          placeholder="Enter a short poetic subtitle for this month..."
          className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 font-serif text-sm italic text-[#0B1528] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Customize Colors */}
      <div className="mt-4">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
          <Palette className="h-3.5 w-3.5 text-[#1D4ED8]" />
          Customize Colors
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { key: 'titleColor' as const, label: 'Month Title', value: activeTitleColor },
            { key: 'accentPrimary' as const, label: 'Primary Accent', value: activeAccentPrimary },
            { key: 'accentSecondary' as const, label: 'Secondary', value: activeAccentSecondary },
            { key: 'matBg' as const, label: 'Background', value: activeMatBg },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#E6EBF2] bg-[#F8FAFC] px-2.5 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold text-[#0B1528]">
                  {item.label}
                </p>
                <p className="font-mono text-[9px] text-[#5F6C82]">
                  {item.value.toUpperCase()}
                </p>
              </div>
              <input
                type="color"
                aria-label={`${item.label} color`}
                value={item.value}
                onChange={(e) => onChangeColor(item.key, e.target.value)}
                className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Typography, Decorations & Calendar Layout */}
      <div className="mt-4 grid gap-3 border-t border-[#E6EBF2] pt-4 sm:grid-cols-3">
        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            Typography
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeFont('font-script')}
              className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
                activeFont === 'font-script'
                  ? 'bg-[#0B1528] text-white'
                  : 'border border-[#DCE3EE] bg-[#F8FAFC] text-[#5F6C82]'
              }`}
            >
              Script
            </button>
            <button
              type="button"
              onClick={() => onChangeFont('font-serif')}
              className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
                activeFont === 'font-serif'
                  ? 'bg-[#0B1528] text-white'
                  : 'border border-[#DCE3EE] bg-[#F8FAFC] text-[#5F6C82]'
              }`}
            >
              Serif
            </button>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            Decorations
          </p>
          <button
            type="button"
            onClick={onToggleDecorations}
            className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-all ${
              showDecorations
                ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#1D4ED8]/30'
                : 'border border-[#DCE3EE] bg-[#F8FAFC] text-[#5F6C82]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {showDecorations ? 'Decorations On' : 'Decorations Off'}
          </button>
        </div>

        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
            Calendar Design
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeLayout('ribbon')}
              className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
                bottomLayout === 'ribbon'
                  ? 'bg-[#0B1528] text-white'
                  : 'border border-[#DCE3EE] bg-[#F8FAFC] text-[#5F6C82]'
              }`}
            >
              Ribbon
            </button>
            <button
              type="button"
              onClick={() => onChangeLayout('grid')}
              className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
                bottomLayout === 'grid'
                  ? 'bg-[#0B1528] text-white'
                  : 'border border-[#DCE3EE] bg-[#F8FAFC] text-[#5F6C82]'
              }`}
            >
              SUN–SAT
            </button>
          </div>
        </div>
      </div>

      <p className="mt-3 text-[11px] text-[#5F6C82]">
        All changes apply exclusively to{' '}
        <span className="font-semibold text-[#0B1528]">
          {monthLabel} ({monthKey})
        </span>
        . Other months and other years remain completely unchanged.
      </p>
    </section>
  );
};
