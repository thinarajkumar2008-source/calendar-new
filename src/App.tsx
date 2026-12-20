import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ExploreCalendarPage } from './pages/ExploreCalendarPage';
import { CreateCalendarPage } from './pages/CreateCalendarPage';
import { MyCalendarsPage } from './pages/MyCalendarsPage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AccountPage } from './pages/AccountPage';
import { useAuth } from './context/AuthContext';
import { AuthApiError, verifyEmailToken } from './services/authApi';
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

const PROTECTED_PAGES = new Set<NavPage>(['account']);

export const App: React.FC = () => {
  const { user, isHydrating, refreshUser } = useAuth();

  const [initialResetToken, setInitialResetToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const token = new URLSearchParams(window.location.search).get('resetToken');
    if (token) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('resetToken');
      window.history.replaceState({}, '', nextUrl.toString());
    }
    return token;
  });

  const [pendingVerifyToken, setPendingVerifyToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const token = new URLSearchParams(window.location.search).get('verifyToken');
    if (token) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('verifyToken');
      window.history.replaceState({}, '', nextUrl.toString());
    }
    return token;
  });

  const [activePage, setActivePage] = useState<NavPage>(() => {
    if (initialResetToken) return 'login';
    if (typeof window !== 'undefined') {
      const paramPage = new URLSearchParams(window.location.search).get('page');
      if (paramPage === 'account') return 'account';
      if (paramPage === 'login') return 'login';
      if (paramPage === 'register') return 'register';
    }
    return 'home';
  });

  const [postLoginPage, setPostLoginPage] = useState<NavPage>('account');
  const [loginRedirectNotice, setLoginRedirectNotice] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [loadedCalendar, setLoadedCalendar] =
    useState<SavedCalendarRecord | null>(null);
  const [explorePreset, setExplorePreset] =
    useState<ExplorePresetRequest | null>(null);

  const showStatusMessage = useCallback(
    (type: 'success' | 'error', text: string) => {
      setStatusBanner({ type, text });
    },
    []
  );

  const handledVerifyTokensRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!pendingVerifyToken) return;
    if (handledVerifyTokensRef.current.has(pendingVerifyToken)) return;
    handledVerifyTokensRef.current.add(pendingVerifyToken);
    const token = pendingVerifyToken;
    setPendingVerifyToken(null);

    verifyEmailToken(token)
      .then(async (message) => {
        await refreshUser();
        showStatusMessage('success', message);
      })
      .catch((err) => {
        const message =
          err instanceof AuthApiError
            ? err.message
            : 'Unable to verify your email address.';
        showStatusMessage('error', message);
      });
  }, [pendingVerifyToken, refreshUser, showStatusMessage]);

  useEffect(() => {
    if (!statusBanner) return;
    const timer = window.setTimeout(() => {
      setStatusBanner(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [statusBanner]);

  // Keep ?page=account synced cleanly so refreshing My Account restores the route & session
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextUrl = new URL(window.location.href);
    if (activePage === 'account') {
      nextUrl.searchParams.set('page', 'account');
    } else if (nextUrl.searchParams.has('page')) {
      nextUrl.searchParams.delete('page');
    }
    const targetUrl = nextUrl.toString();
    if (targetUrl !== window.location.href) {
      window.history.replaceState({}, '', targetUrl);
    }
  }, [activePage]);

  // Enforce protected route guard once initial session hydration completes
  useEffect(() => {
    if (isHydrating) return;
    if (PROTECTED_PAGES.has(activePage) && !user) {
      setPostLoginPage(activePage);
      setLoginRedirectNotice('Please sign in to access your My Account page.');
      setActivePage('login');
    }
  }, [activePage, isHydrating, user]);

  const navigateTo = useCallback(
    (page: NavPage) => {
      if (PROTECTED_PAGES.has(page) && !isHydrating && !user) {
        setPostLoginPage(page);
        setLoginRedirectNotice('Please sign in to access your My Account page.');
        setActivePage('login');
        return;
      }

      if (page === 'login' || page === 'register') {
        if (!PROTECTED_PAGES.has(activePage) && activePage !== 'login' && activePage !== 'register') {
          setPostLoginPage(
            activePage === 'home' || activePage === 'about' ? 'account' : activePage
          );
        }
        if (page === 'register') {
          setLoginRedirectNotice(null);
        }
      } else {
        setLoginRedirectNotice(null);
      }

      setActivePage(page);
    },
    [activePage, isHydrating, user]
  );

  const handleAuthSuccess = useCallback(() => {
    setLoginRedirectNotice(null);
    const destination =
      postLoginPage && postLoginPage !== 'login' && postLoginPage !== 'register'
        ? postLoginPage
        : 'account';
    setPostLoginPage('account');
    setActivePage(destination);
    showStatusMessage('success', 'Authentication successful. Welcome to CALENDRA.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [postLoginPage, showStatusMessage]);

  const handleOpenSavedCalendar = (record: SavedCalendarRecord) => {
    setLoadedCalendar(record);
    navigateTo('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseExploreLayout = (sample: SampleCalendarData) => {
    setExplorePreset({
      year: sample.year,
      monthIndex: sample.monthIndex,
      themeId: CATEGORY_TO_THEME[sample.category] ?? 'beach-summer',
      tagline: sample.tagline,
    });
    navigateTo('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="calendra-ambient-canvas flex min-h-screen flex-col text-[#20232B]">
        <Navbar
          activePage={activePage}
          onNavigate={navigateTo}
          onStatusMessage={showStatusMessage}
        />

        <AnimatePresence>
          {statusBanner && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-auto mt-3 w-full max-w-3xl px-4 sm:px-6"
            >
              <div
                role={statusBanner.type === 'error' ? 'alert' : 'status'}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs font-medium shadow-sm ${
                  statusBanner.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  {statusBanner.type === 'error' ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  <span>{statusBanner.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusBanner(null)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {activePage === 'home' && <HomePage onNavigate={navigateTo} />}
              {activePage === 'explore' && (
                <ExploreCalendarPage
                  onNavigate={navigateTo}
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
                  onNavigate={navigateTo}
                  onOpenCalendar={handleOpenSavedCalendar}
                />
              )}
              {activePage === 'about' && <AboutPage onNavigate={navigateTo} />}
              {activePage === 'login' && (
                <LoginPage
                  onNavigate={navigateTo}
                  onAuthSuccess={handleAuthSuccess}
                  redirectMessage={loginRedirectNotice}
                  initialResetToken={initialResetToken}
                  onClearResetToken={() => setInitialResetToken(null)}
                />
              )}
              {activePage === 'register' && (
                <RegisterPage
                  onNavigate={navigateTo}
                  onAuthSuccess={handleAuthSuccess}
                />
              )}
              {activePage === 'account' &&
                (isHydrating ? (
                  <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
                    <Loader2 className="h-7 w-7 animate-spin text-[#4F75D8]" />
                    <p className="mt-3 text-sm font-medium text-[#737783]">
                      Restoring your authenticated session...
                    </p>
                  </div>
                ) : (
                  <AccountPage
                    onNavigate={navigateTo}
                    onStatusMessage={showStatusMessage}
                  />
                ))}
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer onNavigate={navigateTo} />
      </div>
    </MotionConfig>
  );
};

export default App;
