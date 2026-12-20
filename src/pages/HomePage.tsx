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
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E8E5DF]">
        {/* Subtle Ivory + Champagne + Soft Blue Ambient Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-20 h-96 w-96 rounded-full bg-[#7BA0EC]/[0.12] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-32 h-80 w-80 rounded-full bg-[#D8BC89]/[0.18] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-16 h-64 w-64 -translate-x-1/2 rounded-full bg-[#5276D8]/[0.07] blur-3xl"
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/45 bg-white/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E6D23] shadow-2xs backdrop-blur-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
              Every Month Has Its Own Story
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="mt-6 font-serif text-4xl font-bold leading-[1.06] tracking-[0.03em] text-[#20232B] sm:text-5xl lg:text-[3.75rem]"
            >
              TURN YOUR MEMORIES INTO CALENDARS.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#737783] sm:text-lg"
            >
              Transform your favorite photographs into bespoke panoramic monthly calendars —
              individually styled around each memory&apos;s atmosphere, palette, and story.
            </motion.p>

            {/* Primary & Secondary Hero Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22 }}
              className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
            >
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#20232B] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_18px_36px_-14px_rgba(32,35,43,0.45)] ring-1 ring-[#C5A46D]/50 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5276D8] hover:shadow-[0_20px_40px_-14px_rgba(82,118,216,0.45)] sm:w-auto"
              >
                CREATE YOUR CALENDAR
                <ArrowRight className="h-4 w-4 text-[#C5A46D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E8E5DF] bg-white/90 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#20232B] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5276D8] hover:text-[#5276D8] sm:w-auto"
              >
                <Compass className="h-4 w-4 text-[#5276D8]" />
                EXPLORE CALENDARS
              </button>
            </motion.div>
          </div>

          {/* Interactive Sample Photo-Calendar Showcase Stage */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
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
                        ? 'bg-[#20232B] text-white shadow-sm ring-1 ring-[#C5A46D]/55'
                        : 'border border-[#E8E5DF] bg-white/90 text-[#737783] hover:border-[#5276D8]/45 hover:text-[#20232B]'
                    }`}
                  >
                    {sample.month} {sample.year} · {sample.category}
                  </button>
                );
              })}
            </div>

            {/* Featured Panoramic Landscape Photo-Calendar */}
            <div className="relative rounded-3xl border border-[#E8E5DF]/80 bg-white/60 p-2.5 shadow-[0_28px_70px_-28px_rgba(32,35,43,0.22)] backdrop-blur-xs sm:p-3.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-[32px] bg-gradient-to-tr from-[#D4B886]/24 via-[#FAF9F5]/40 to-[#7BA0EC]/20 blur-2xl"
              />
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
                  className="min-w-0 w-full rounded-2xl border border-[#E8E5DF]/90 bg-white/75 p-2 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#C5A46D]/60 hover:shadow-md focus:outline-none"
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
                  />
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* EDITORIAL DESIGN PILLARS SECTION */}
      <section className="bg-white/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E8E5DF] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5276D8]">
                Signature Landscape Craft
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#20232B] sm:text-4xl">
                Designed Around the Photograph, Not a Generic Grid.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#737783]">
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
                desc: 'Pick any calendar year and explore all 12 months with automatic weekday and leap-year accuracy.',
              },
              {
                icon: ImageIcon,
                step: '02',
                title: 'Frame Your Photograph',
                desc: 'Crop and position your favorite coastal, family, or nature moments across a wide landscape canvas.',
              },
              {
                icon: Layers,
                step: '03',
                title: 'Dynamic Monthly Story',
                desc: 'Color-inspired themes, refined headers, and print-ready PNG & PDF exports unify every single page.',
              },
            ].map((pillar) => (
              <div
                key={pillar.step}
                className="group rounded-2xl border border-[#E8E5DF] bg-[#F8F7F4]/85 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5A46D]/60 hover:bg-white hover:shadow-[0_18px_40px_-24px_rgba(32,35,43,0.18)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20232B] text-[#C5A46D] shadow-xs transition-colors group-hover:bg-[#5276D8] group-hover:text-white">
                    <pillar.icon className="h-5 w-5" />
                  </div>
                  <span className="font-serif text-2xl font-bold text-[#C5A46D]/85">
                    {pillar.step}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-[#20232B]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#737783]">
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
