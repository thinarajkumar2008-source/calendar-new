import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Image as ImageIcon,
  Layers,
  Sparkles,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { NavPage } from '../types/calendar';
import { SAMPLE_CALENDARS } from '../data/sampleCalendars';
import { LandscapeCalendarCard } from '../components/LandscapeCalendarCard';

interface HomePageProps {
  onNavigate: (page: NavPage) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const featured = SAMPLE_CALENDARS[activeSampleIndex];

  return (
    <div className="bg-white">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E6EBF2] bg-gradient-to-b from-white via-[#F9FAFC] to-[#F4F6F9]">
        {/* Subtle decorative ambient accents */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#1D4ED8]/[0.05] blur-3xl" />
        <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-[#C8A24D]/[0.08] blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C8A24D]/40 bg-[#F9F3E3]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#8E6D23]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C8A24D]" />
              Every Month Has Its Own Story
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-6 font-serif text-4xl font-bold tracking-[0.04em] text-[#0B1528] sm:text-5xl lg:text-6xl"
            >
              TURN YOUR MEMORIES INTO CALENDARS.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#5F6C82] sm:text-lg"
            >
              Transform your favorite photographs into beautiful personalized monthly calendars.
            </motion.p>

            {/* Primary & Secondary Hero Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
            >
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0B1528] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_14px_30px_-10px_rgba(11,21,40,0.45)] ring-1 ring-[#C8A24D]/45 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] sm:w-auto"
              >
                CREATE MY CALENDAR
                <ArrowRight className="h-4 w-4 text-[#D8B768]" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1528] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:text-[#1D4ED8] sm:w-auto"
              >
                <Compass className="h-4 w-4 text-[#1D4ED8]" />
                EXPLORE CALENDARS
              </button>
            </motion.div>
          </div>

          {/* Interactive Sample Photo-Calendar Showcase Stage */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3 }}
            className="mx-auto mt-12 max-w-5xl"
          >
            {/* Sample Edition Switcher Tabs */}
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
              {SAMPLE_CALENDARS.map((sample, idx) => {
                const isSelected = idx === activeSampleIndex;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setActiveSampleIndex(idx)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-all ${
                      isSelected
                        ? 'bg-[#0B1528] text-white shadow-sm ring-1 ring-[#C8A24D]/50'
                        : 'border border-[#DCE3EE] bg-white text-[#5F6C82] hover:border-[#1D4ED8]/40 hover:text-[#0B1528]'
                    }`}
                  >
                    {sample.month} {sample.year} · {sample.category}
                  </button>
                );
              })}
            </div>

            {/* Featured Panoramic Landscape Photo-Calendar */}
            <div className="relative">
              <div className="absolute -inset-3 -z-10 rounded-[28px] bg-gradient-to-tr from-[#0B1528]/10 via-[#C8A24D]/15 to-[#1D4ED8]/10 blur-xl" />
              <LandscapeCalendarCard
                month={featured.month}
                year={featured.year}
                tagline={featured.tagline}
                imageUrl={featured.imageUrl}
                motif={featured.motif}
                daysInMonth={featured.daysInMonth}
                firstDayMonIndex={featured.firstDayMonIndex}
                palette={featured.palette}
              />
            </div>

            {/* Secondary Preview Strip */}
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {SAMPLE_CALENDARS.filter((_, i) => i !== activeSampleIndex).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setActiveSampleIndex(
                      SAMPLE_CALENDARS.findIndex((s) => s.id === item.id)
                    )
                  }
                  className="min-w-0 w-full text-left focus:outline-none"
                >
                  <LandscapeCalendarCard
                    month={item.month}
                    year={item.year}
                    tagline={item.tagline}
                    imageUrl={item.imageUrl}
                    motif={item.motif}
                    daysInMonth={item.daysInMonth}
                    firstDayMonIndex={item.firstDayMonIndex}
                    palette={item.palette}
                    compact
                    className="hover:-translate-y-1 hover:border-[#C8A24D]/60"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* EDITORIAL DESIGN PILLARS SECTION */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E6EBF2] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1D4ED8]">
                Signature Landscape Craft
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B1528] sm:text-4xl">
                Designed Around the Photograph, Not a Generic Grid.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#5F6C82]">
              Every CALENDRA sheet elevates your memory into a wide panoramic artwork,
              anchoring the month in calligraphic typography above a crisp architectural date ribbon.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: CalendarIcon,
                step: '01',
                title: 'Select Year & Month',
                desc: 'Pick any calendar year and browse all 12 months in a tactile studio workspace built for storytelling.',
              },
              {
                icon: ImageIcon,
                step: '02',
                title: 'Place Your Photograph',
                desc: 'Frame your favorite coastal, family, or nature moments across a generous panoramic landscape canvas.',
              },
              {
                icon: Layers,
                step: '03',
                title: 'Harmonic Monthly Story',
                desc: 'Calligraphic headers, subtle gold & royal blue accents, and a clean bottom date strip unify every page.',
              },
            ].map((pillar) => (
              <div
                key={pillar.step}
                className="group rounded-2xl border border-[#E6EBF2] bg-[#F4F6F9]/55 p-7 transition-all duration-200 hover:border-[#C8A24D]/50 hover:bg-white hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768] shadow-sm transition-colors group-hover:bg-[#1D4ED8] group-hover:text-white">
                    <pillar.icon className="h-5 w-5" />
                  </div>
                  <span className="font-serif text-2xl font-bold text-[#C8A24D]/80">
                    {pillar.step}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-[#0B1528]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5F6C82]">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
