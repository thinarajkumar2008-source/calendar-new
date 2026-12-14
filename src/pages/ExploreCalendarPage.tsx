import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { SAMPLE_CALENDARS } from '../data/sampleCalendars';
import { LandscapeCalendarCard } from '../components/LandscapeCalendarCard';
import { NavPage, SampleCalendarData } from '../types/calendar';

interface ExploreCalendarPageProps {
  onNavigate: (page: NavPage) => void;
  onUseLayout?: (sample: SampleCalendarData) => void;
}

const CATEGORIES = ['All', 'Coastal', 'Nature', 'Winter'] as const;

export const ExploreCalendarPage: React.FC<ExploreCalendarPageProps> = ({
  onNavigate,
  onUseLayout,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>('All');

  const filtered =
    selectedCategory === 'All'
      ? SAMPLE_CALENDARS
      : SAMPLE_CALENDARS.filter((c) => c.category === selectedCategory);

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F4F6F9] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#DCE3EE] pb-8 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A24D]/40 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6D23]">
              <Compass className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Curated Gallery
            </div>
            <h1 className="mt-3 font-serif text-3xl font-bold text-[#0B1528] sm:text-4xl">
              Explore Landscape Calendar Editions
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5F6C82]">
              Browse signature panoramic photo-calendar themes crafted to pair photography,
              calligraphy, and refined horizontal date ribbons.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const active = category === selectedCategory;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all ${
                    active
                      ? 'bg-[#0B1528] text-white shadow-sm ring-1 ring-[#C8A24D]/50'
                      : 'border border-[#DCE3EE] bg-white text-[#5F6C82] hover:border-[#1D4ED8]/40 hover:text-[#0B1528]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-8">
          {filtered.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="min-w-0 rounded-3xl border border-[#DCE3EE] bg-white p-5 shadow-xs sm:p-7"
            >
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
                    {item.category} Collection
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B1528]">
                    {item.month} {item.year} — “{item.tagline}”
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUseLayout ? onUseLayout(item) : onNavigate('create')
                  }
                  className="inline-flex items-center gap-2 self-start rounded-full bg-[#0B1528] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#1D4ED8] sm:self-auto"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#D8B768]" />
                  Use This Layout
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <LandscapeCalendarCard
                month={item.month}
                year={item.year}
                tagline={item.tagline}
                imageUrl={item.imageUrl}
                motif={item.motif}
                daysInMonth={item.daysInMonth}
                firstDayMonIndex={item.firstDayMonIndex}
                palette={item.palette}
              />
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
};
