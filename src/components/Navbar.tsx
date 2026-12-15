import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, CalendarDays, Sparkles } from 'lucide-react';
import { NavPage } from '../types/calendar';

interface NavbarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
}

const NAV_ITEMS: { id: NavPage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore Calendar' },
  { id: 'create', label: 'Create Calendar' },
  { id: 'my-calendars', label: 'My Calendars' },
  { id: 'about', label: 'About' },
];

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: NavPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-2xl border border-[#E8E5DF]/90 bg-white/86 shadow-[0_14px_38px_-18px_rgba(32,35,43,0.14)] backdrop-blur-md">
        <div className="flex h-[4.5rem] items-center justify-between px-4 sm:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="group flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#20232B] text-white shadow-xs ring-1 ring-[#C5A46D]/45 transition-transform duration-200 group-hover:scale-[1.03]">
              <CalendarDays className="h-5 w-5 text-[#C5A46D]" />
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#5276D8]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-[22px] font-bold tracking-[0.16em] text-[#20232B]">
                  CALENDRA
                </span>
                <span className="hidden rounded-full border border-[#C5A46D]/40 bg-[#F7F1E5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6D23] sm:inline-block">
                  Atelier
                </span>
              </div>
              <p className="text-[11px] font-medium tracking-wide text-[#737783]">
                Every Month Has Its Own Story.
              </p>
            </div>
          </button>

          {/* Desktop Links */}
          <nav
            className="hidden items-center gap-1 rounded-full border border-[#E8E5DF]/80 bg-[#F8F7F4]/80 p-1 lg:flex"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#20232B]'
                      : 'text-[#737783] hover:text-[#20232B]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      className="absolute inset-0 rounded-full bg-white shadow-xs ring-1 ring-[#E8E5DF]"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.label}
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#5276D8] to-[#C5A46D]" />
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={() => handleNavClick('create')}
              className="inline-flex items-center gap-2 rounded-full bg-[#20232B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-xs ring-1 ring-[#C5A46D]/40 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5276D8] hover:shadow-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
              Create Now
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] text-[#20232B] transition-colors hover:bg-[#F1F0EC] lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[#E8E5DF] bg-white/95 rounded-b-2xl lg:hidden"
            >
              <div className="space-y-1 px-4 py-4 sm:px-6">
                {NAV_ITEMS.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#20232B] text-white'
                          : 'text-[#20232B] hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#C5A46D]" />
                      )}
                    </button>
                  );
                })}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleNavClick('create')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5276D8] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-white shadow-xs"
                  >
                    <Sparkles className="h-4 w-4 text-[#F7F1E5]" />
                    CREATE YOUR CALENDAR
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
