import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  CalendarDays,
  Sparkles,
  LogIn,
  LogOut,
  User,
  UserPlus,
  ChevronDown,
  Settings,
} from 'lucide-react';
import { NavPage } from '../types/calendar';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onStatusMessage?: (type: 'success' | 'error', text: string) => void;
}

const NAV_ITEMS: { id: NavPage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore Calendar' },
  { id: 'create', label: 'Create Calendar' },
  { id: 'my-calendars', label: 'My Calendars' },
  { id: 'about', label: 'About' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  onStatusMessage,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const { user, logout } = useAuth();

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavClick = (page: NavPage) => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setProfileMenuOpen(false);
      setMobileOpen(false);
      onStatusMessage?.('success', 'Signed out cleanly. Your server session has ended.');
      if (activePage === 'account') {
        onNavigate('home');
      }
    } catch {
      onStatusMessage?.('error', 'Failed to sign out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-2xl border border-[#E8E5DF]/90 bg-white/86 shadow-[0_14px_38px_-18px_rgba(32,35,43,0.14)] backdrop-blur-md">
        <div className="flex h-[4.5rem] items-center justify-between gap-2 px-4 sm:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#20232B] text-white shadow-xs ring-1 ring-[#C5A46D]/45 transition-transform duration-200 group-hover:scale-[1.03]">
              <CalendarDays className="h-5 w-5 text-[#C5A46D]" />
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#5276D8]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-[21px] font-bold tracking-[0.15em] text-[#20232B]">
                  CALENDRA
                </span>
                <span className="hidden rounded-full border border-[#C5A46D]/40 bg-[#F7F1E5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6D23] xl:inline-block">
                  Atelier
                </span>
              </div>
              <p className="hidden text-[11px] font-medium tracking-wide text-[#737783] sm:block">
                Every Month Has Its Own Story.
              </p>
            </div>
          </button>

          {/* Desktop Links */}
          <nav
            className="hidden items-center gap-0.5 rounded-full border border-[#E8E5DF]/80 bg-[#F8F7F4]/80 p-1 lg:flex"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-200 xl:px-3.5 ${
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

          {/* Desktop Auth & CTA */}
          <div className="hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-2">
            {user ? (
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  aria-label="User account menu"
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border py-1.5 pl-2 pr-3 text-xs font-semibold transition-all ${
                    profileMenuOpen || activePage === 'account'
                      ? 'border-[#4F75D8] bg-[#EEF3FC] text-[#20232B]'
                      : 'border-[#E8E5DF] bg-[#FAF9F5] text-[#20232B] hover:border-[#4F75D8]/50 hover:bg-white'
                  }`}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#20232B] text-[11px] font-bold text-[#C5A46D]">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[105px] truncate xl:max-w-[140px]">
                    {user.fullName}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#737783] transition-transform duration-150 ${
                      profileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      role="menu"
                      aria-label="User Profile Menu"
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E8E5DF] bg-white p-2 shadow-[0_20px_48px_-16px_rgba(32,35,43,0.22)]"
                    >
                      <div className="border-b border-[#E8E5DF] px-3 py-2.5">
                        <p className="truncate text-xs font-bold text-[#20232B]">
                          {user.fullName}
                        </p>
                        <p className="truncate text-[11px] text-[#737783]">
                          {user.email}
                        </p>
                      </div>

                      <div className="mt-1.5 space-y-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavClick('account')}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                            activePage === 'account'
                              ? 'bg-[#EEF3FC] text-[#4F75D8]'
                              : 'text-[#20232B] hover:bg-[#FAF9F5]'
                          }`}
                        >
                          <Settings className="h-3.5 w-3.5 text-[#4F75D8]" />
                          My Account
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          disabled={isLoggingOut}
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          {isLoggingOut ? 'Signing Out...' : 'Logout'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('login')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold transition-all ${
                    activePage === 'login'
                      ? 'border-[#4F75D8] bg-[#EEF3FC] text-[#4F75D8]'
                      : 'border-[#E8E5DF] bg-[#FAF9F5] text-[#20232B] hover:border-[#4F75D8]/50 hover:bg-white'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5 text-[#4F75D8]" />
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('register')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-semibold transition-all ${
                    activePage === 'register'
                      ? 'border-[#8A75D6] bg-[#F3F0FC] text-[#6B54C4]'
                      : 'border-[#C5A46D]/45 bg-[#FBF6EC] text-[#7A5E21] hover:border-[#C5A46D] hover:bg-[#F7EEDB]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5 text-[#C5A46D]" />
                  Sign Up
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => handleNavClick('create')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#20232B] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.11em] text-white shadow-xs ring-1 ring-[#C5A46D]/40 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5276D8] hover:shadow-md xl:px-4"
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
              className="overflow-hidden rounded-b-2xl border-t border-[#E8E5DF] bg-white/95 lg:hidden"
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

                <div className="space-y-2 pt-2">
                  {user ? (
                    <div className="space-y-2 rounded-xl border border-[#E8E5DF] bg-[#FAF9F5] p-3">
                      <div className="flex items-center gap-2.5 px-1">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#20232B] text-xs font-bold text-[#C5A46D]">
                          {user.fullName.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#20232B]">
                            {user.fullName}
                          </p>
                          <p className="truncate text-[11px] text-[#737783]">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleNavClick('account')}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-white px-3 py-2 text-xs font-semibold text-[#20232B]"
                        >
                          <User className="h-3.5 w-3.5 text-[#4F75D8]" />
                          My Account
                        </button>
                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Logout
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleNavClick('login')}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E8E5DF] bg-[#FAF9F5] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#20232B]"
                      >
                        <LogIn className="h-3.5 w-3.5 text-[#4F75D8]" />
                        Login
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavClick('register')}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-[#C5A46D]/45 bg-[#FBF6EC] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#7A5E21]"
                      >
                        <UserPlus className="h-3.5 w-3.5 text-[#C5A46D]" />
                        Sign Up
                      </button>
                    </div>
                  )}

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
