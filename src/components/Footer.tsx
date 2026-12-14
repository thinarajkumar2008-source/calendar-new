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
    <footer className="border-t border-[#1C3157] bg-[#0B1528] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3 md:items-start">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#13223E] ring-1 ring-[#C8A24D]/40">
                <CalendarDays className="h-4 w-4 text-[#D8B768]" />
              </div>
              <span className="font-serif text-xl font-bold tracking-[0.14em] text-white">
                CALENDRA
              </span>
            </div>
            <p className="text-sm font-medium text-[#D8B768]">
              Every Month Has Its Own Story.
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-slate-300">
              Bespoke landscape photo calendars crafted around your cherished
              photographs, refined typography, and gallery-grade horizontal layouts.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D8B768]">
              Explore Studio
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => go('home')}
                  className="transition-colors hover:text-white"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('explore')}
                  className="transition-colors hover:text-white"
                >
                  Explore Calendar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('create')}
                  className="transition-colors hover:text-white"
                >
                  Create Calendar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('my-calendars')}
                  className="transition-colors hover:text-white"
                >
                  My Calendars
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('about')}
                  className="transition-colors hover:text-white"
                >
                  About
                </button>
              </li>
            </ul>
          </div>

          {/* Craft Promise */}
          <div className="rounded-2xl border border-[#1C3157] bg-[#13223E]/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D8B768]">
              Signature Landscape Format
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Inspired by panoramic art calendars: upper full-bleed photography
              paired with calligraphic monthly headers and a precision horizontal date strip.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#1C3157] pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CALENDRA Atelier. All rights reserved.</p>
          <p className="text-slate-400">
            Part 1 Foundation — Design & Studio Layout
          </p>
        </div>
      </div>
    </footer>
  );
};
