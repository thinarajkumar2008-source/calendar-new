import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Palette, Printer, Sparkles } from 'lucide-react';
import { NavPage } from '../types/calendar';

interface AboutPageProps {
  onNavigate: (page: NavPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A24D]/40 bg-[#F9F3E3] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6D23]">
            <Sparkles className="h-3.5 w-3.5 text-[#C8A24D]" />
            About CALENDRA
          </div>
          <h1 className="mt-5 font-serif text-4xl font-bold text-[#0B1528] sm:text-5xl">
            Every Month Has Its Own Story.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#5F6C82]">
            CALENDRA reimagines the photo calendar as an expressive panoramic art piece —
            pairing your most meaningful photographs with calligraphic month headers and
            clean architectural date strips.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Palette,
              title: 'Photograph-Led Design',
              body: 'Instead of forcing photos into cramped boxes, our landscape format places your memory front and center across the canvas.',
            },
            {
              icon: Award,
              title: 'Editorial Typography',
              body: 'Graceful script month titles paired with crisp serif numerals and delicate seasonal motifs give every page heirloom character.',
            },
            {
              icon: Printer,
              title: 'Built for Keeping',
              body: 'Designed from day one for clean panoramic viewing, high-resolution sharing, and future print-ready PDF & PNG export.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E6EBF2] bg-[#F4F6F9]/70 p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768]">
                <item.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-xl font-bold text-[#0B1528]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5F6C82]">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-[#0B1528] p-8 text-center text-white shadow-lg sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B768]">
            Begin Your Edition
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold">
            Ready to Turn Your Memories Into Calendars?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Step into the studio to select your year, choose a month, and preview your
            first panoramic photo calendar.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#2563EB]"
          >
            CREATE MY CALENDAR
            <ArrowRight className="h-4 w-4 text-[#D8B768]" />
          </button>
        </div>
      </div>
    </div>
  );
};
