import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ExploreCalendarPage } from './pages/ExploreCalendarPage';
import { CreateCalendarPage } from './pages/CreateCalendarPage';
import { MyCalendarsPage } from './pages/MyCalendarsPage';
import { AboutPage } from './pages/AboutPage';
import {
  NavPage,
  SampleCalendarData,
  SavedCalendarRecord,
  ThemeId,
} from './types/calendar';

export interface ExplorePresetRequest {
  year: number;
  monthIndex: number;
  themeId: ThemeId;
  tagline: string;
}

const CATEGORY_TO_THEME: Record<SampleCalendarData['category'], ThemeId> = {
  Coastal: 'beach-summer',
  Nature: 'nature',
  Winter: 'winter',
  Family: 'family',
};

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [loadedCalendar, setLoadedCalendar] =
    useState<SavedCalendarRecord | null>(null);
  const [explorePreset, setExplorePreset] =
    useState<ExplorePresetRequest | null>(null);

  const handleOpenSavedCalendar = (record: SavedCalendarRecord) => {
    setLoadedCalendar(record);
    setActivePage('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseExploreLayout = (sample: SampleCalendarData) => {
    setExplorePreset({
      year: sample.year,
      monthIndex: sample.monthIndex,
      themeId: CATEGORY_TO_THEME[sample.category] ?? 'beach-summer',
      tagline: sample.tagline,
    });
    setActivePage('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0B1528]">
      <Navbar activePage={activePage} onNavigate={setActivePage} />
      <main className="flex-1">
        {activePage === 'home' && <HomePage onNavigate={setActivePage} />}
        {activePage === 'explore' && (
          <ExploreCalendarPage
            onNavigate={setActivePage}
            onUseLayout={handleUseExploreLayout}
          />
        )}
        {activePage === 'create' && (
          <CreateCalendarPage
            initialCalendar={loadedCalendar}
            onClearLoaded={() => setLoadedCalendar(null)}
            explorePreset={explorePreset}
            onClearExplorePreset={() => setExplorePreset(null)}
          />
        )}
        {activePage === 'my-calendars' && (
          <MyCalendarsPage
            onNavigate={setActivePage}
            onOpenCalendar={handleOpenSavedCalendar}
          />
        )}
        {activePage === 'about' && <AboutPage onNavigate={setActivePage} />}
      </main>
      <Footer onNavigate={setActivePage} />
    </div>
  );
};

export default App;
