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
    <header className="sticky top-0 z-50 border-b border-[#E6EBF2] bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1528] text-white shadow-sm ring-1 ring-[#C8A24D]/40 transition-transform duration-200 group-hover:scale-[1.03]">
            <CalendarDays className="h-5 w-5 text-[#D8B768]" />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#1D4ED8]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold tracking-[0.14em] text-[#0B1528]">
                CALENDRA
              </span>
              <span className="hidden rounded-full border border-[#C8A24D]/40 bg-[#F9F3E3] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#8E6D23] sm:inline-block">
                Atelier
              </span>
            </div>
            <p className="text-[11px] font-medium tracking-wide text-[#5F6C82]">
              Every Month Has Its Own Story.
            </p>
          </div>
        </button>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'text-[#0B1528]'
                    : 'text-[#5F6C82] hover:bg-[#F4F6F9] hover:text-[#0B1528]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute inset-x-3 -bottom-[1px] h-[2.5px] rounded-full bg-gradient-to-r from-[#1D4ED8] via-[#C8A24D] to-[#1D4ED8]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={() => handleNavClick('create')}
            className="inline-flex items-center gap-2 rounded-full bg-[#0B1528] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm ring-1 ring-[#C8A24D]/35 transition-all duration-200 hover:bg-[#1D4ED8] hover:shadow-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D8B768]" />
            Create Now
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6EBF2] bg-[#F4F6F9] text-[#0B1528] transition-colors hover:bg-[#E6EBF2] lg:hidden"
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
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#E6EBF2] bg-white lg:hidden"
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
                        ? 'bg-[#0B1528] text-white'
                        : 'text-[#0B1528] hover:bg-[#F4F6F9]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-[#D8B768]" />
                    )}
                  </button>
                );
              })}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleNavClick('create')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-white shadow-sm"
                >
                  <Sparkles className="h-4 w-4 text-[#D8B768]" />
                  Create My Calendar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
