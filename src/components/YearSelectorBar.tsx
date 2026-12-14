import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Search, Sparkles } from 'lucide-react';
import {
  AVAILABLE_YEARS,
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
} from '../data/sampleCalendars';

interface YearSelectorBarProps {
  selectedYear: number;
  isLeapYear: boolean;
  totalDays: number;
  onSelectYear: (year: number) => void;
}

export const YearSelectorBar: React.FC<YearSelectorBarProps> = ({
  selectedYear,
  isLeapYear,
  totalDays,
  onSelectYear,
}) => {
  const [searchInput, setSearchInput] = useState<string>(String(selectedYear));
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(String(selectedYear));
    setValidationError(null);
  }, [selectedYear]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(searchInput.trim(), 10);
    if (
      Number.isNaN(parsed) ||
      !/^\d{4}$/.test(searchInput.trim()) ||
      parsed < MIN_SUPPORTED_YEAR ||
      parsed > MAX_SUPPORTED_YEAR
    ) {
      setValidationError(
        `Enter a valid 4-digit year between ${MIN_SUPPORTED_YEAR} and ${MAX_SUPPORTED_YEAR}.`
      );
      return;
    }
    setValidationError(null);
    onSelectYear(parsed);
  };

  const handlePreviousYear = () => {
    if (selectedYear > MIN_SUPPORTED_YEAR) {
      onSelectYear(selectedYear - 1);
    }
  };

  const handleNextYear = () => {
    if (selectedYear < MAX_SUPPORTED_YEAR) {
      onSelectYear(selectedYear + 1);
    }
  };

  return (
    <section
      aria-label="Year Selection"
      className="rounded-2xl border border-[#DCE3EE] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Title & Leap Year Status */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768] shadow-xs">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-xl font-bold text-[#0B1528]">
                Year Selection
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isLeapYear
                    ? 'border border-[#C8A24D]/50 bg-[#F9F3E3] text-[#8E6D23]'
                    : 'border border-[#DCE3EE] bg-[#F4F6F9] text-[#5F6C82]'
                }`}
              >
                {isLeapYear && <Sparkles className="h-3 w-3 text-[#C8A24D]" />}
                {selectedYear} · {isLeapYear ? 'Leap Year' : 'Standard Year'} ({totalDays} Days)
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#5F6C82]">
              Search any year or step backward and forward to regenerate all 12 months automatically.
            </p>
          </div>
        </div>

        {/* Search Input + Previous/Next Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <label htmlFor="calendra-year-search" className="sr-only">
              Search Year
            </label>
            <div className="relative flex-1 sm:w-36">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6C82]" />
              <input
                id="calendra-year-search"
                type="number"
                inputMode="numeric"
                min={MIN_SUPPORTED_YEAR}
                max={MAX_SUPPORTED_YEAR}
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. 2027"
                aria-label="Search Year"
                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm font-semibold text-[#0B1528] transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-xs transition-colors hover:bg-[#0B1528]"
            >
              Search Year
            </button>
          </form>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreviousYear}
              disabled={selectedYear <= MIN_SUPPORTED_YEAR}
              aria-label="Previous Year"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial"
            >
              <ChevronLeft className="h-4 w-4 text-[#1D4ED8]" />
              Previous Year
            </button>
            <button
              type="button"
              onClick={handleNextYear}
              disabled={selectedYear >= MAX_SUPPORTED_YEAR}
              aria-label="Next Year"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:border-[#1D4ED8]/50 hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial"
            >
              Next Year
              <ChevronRight className="h-4 w-4 text-[#1D4ED8]" />
            </button>
          </div>
        </div>
      </div>

      {validationError && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-red-600">
          {validationError}
        </p>
      )}

      {/* Quick Year Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6EBF2] pt-4">
        <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5F6C82]">
          Quick Select:
        </span>
        {AVAILABLE_YEARS.map((year) => {
          const active = year === selectedYear;
          return (
            <button
              key={year}
              type="button"
              onClick={() => onSelectYear(year)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#0B1528] text-white shadow-xs ring-1 ring-[#C8A24D]/60'
                  : 'border border-[#E6EBF2] bg-[#F8FAFC] text-[#5F6C82] hover:border-[#1D4ED8]/40 hover:bg-white hover:text-[#0B1528]'
              }`}
            >
              {year}
            </button>
          );
        })}
      </div>
    </section>
  );
};
