import React from 'react';
import { CalendarDays } from 'lucide-react';
import { NavPage } from '../types/calendar';

interface FooterProps {
  onNavigate: (page: NavPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const go = (page: NavPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#E8E5DF] bg-[#F1F0EC] text-[#20232B]">
      <div className="gold-hairline h-px w-full opacity-75" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3 md:items-start">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#20232B] ring-1 ring-[#C5A46D]/45">
                <CalendarDays className="h-4 w-4 text-[#C5A46D]" />
              </div>
              <span className="font-serif text-xl font-bold tracking-[0.16em] text-[#20232B]">
                CALENDRA
              </span>
            </div>
            <p className="text-sm font-semibold text-[#8E6D23]">
              Every Month Has Its Own Story.
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-[#737783]">
              Bespoke panoramic photo calendars crafted around your cherished
              photographs, editorial typography, and dynamic monthly themes.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#737783]">
              Explore Studio
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm font-medium text-[#20232B]">
              <li>
                <button
                  type="button"
                  onClick={() => go('home')}
                  className="transition-colors hover:text-[#5276D8]"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('explore')}
                  className="transition-colors hover:text-[#5276D8]"
                >
                  Explore Calendar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('create')}
                  className="transition-colors hover:text-[#5276D8]"
                >
                  Create Calendar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('my-calendars')}
                  className="transition-colors hover:text-[#5276D8]"
                >
                  My Calendars
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('about')}
                  className="transition-colors hover:text-[#5276D8]"
                >
                  About
                </button>
              </li>
            </ul>
          </div>

          {/* Craft Promise */}
          <div className="rounded-2xl border border-[#E8E5DF] bg-white/85 p-5 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5276D8]">
              Signature Landscape Format
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#737783]">
              Inspired by heirloom art calendars: generous upper landscape photography
              paired with calligraphic headers and a precision bottom calendar strip.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E8E5DF] pt-6 text-xs text-[#737783] sm:flex-row">
          <p>© {new Date().getFullYear()} CALENDRA Atelier. All rights reserved.</p>
          <p>Designed for keepsake print, PNG, and PDF editions.</p>
        </div>
      </div>
    </footer>
  );
};
