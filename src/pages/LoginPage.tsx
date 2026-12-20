import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { NavPage } from '../types/calendar';
import {
  AuthApiError,
  loginUser,
  requestPasswordReset,
  resetPasswordWithToken,
} from '../services/authApi';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onNavigate: (page: NavPage) => void;
  onAuthSuccess?: () => void;
  redirectMessage?: string | null;
  initialResetToken?: string | null;
  onClearResetToken?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigate,
  onAuthSuccess,
  redirectMessage = null,
  initialResetToken = null,
  onClearResetToken,
}) => {
  const { setUser } = useAuth();

  const [viewMode, setViewMode] = useState<'login' | 'forgot' | 'reset'>(
    initialResetToken ? 'reset' : 'login'
  );
  const [resetToken, setResetToken] = useState(initialResetToken ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const authenticatedUser = await loginUser({
        email: email.trim(),
        password,
        rememberMe,
      });
      setUser(authenticatedUser);
      setSuccessMessage(`Welcome back, ${authenticatedUser.fullName}! Signing you in...`);
      window.setTimeout(() => {
        if (onAuthSuccess) {
          onAuthSuccess();
        } else {
          onNavigate('create');
        }
      }, 650);
    } catch (err) {
      if (err instanceof AuthApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Unable to reach the authentication server. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await requestPasswordReset(email.trim());
      setSuccessMessage(message);
    } catch (err) {
      if (err instanceof AuthApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Unable to submit password reset request. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!resetToken.trim() || resetToken.trim().length < 32) {
      setErrorMessage('Invalid or missing reset token.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }
    if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setErrorMessage('Password must include at least one letter and one number.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await resetPasswordWithToken({
        token: resetToken.trim(),
        newPassword,
      });
      setUser(null);
      setSuccessMessage(message);
      setNewPassword('');
      setConfirmNewPassword('');
      onClearResetToken?.();
      window.setTimeout(() => {
        setViewMode('login');
      }, 1200);
    } catch (err) {
      if (err instanceof AuthApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Unable to reset password. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-hidden py-12 sm:py-16">
      {/* Subtle Ambient Ivory / Champagne / Soft Blue & Violet Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#D8BC89]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-[#7BA0EC]/14 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#8A75D6]/10 blur-3xl"
      />

      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="studio-card rounded-3xl p-6 shadow-[0_24px_60px_-24px_rgba(32,35,43,0.16)] sm:p-9"
        >
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/45 bg-[#F7F1E5]/75 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6D23]">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
              {viewMode === 'login'
                ? 'Member Sign In'
                : viewMode === 'forgot'
                  ? 'Password Recovery'
                  : 'Complete Password Reset'}
            </div>
            <h1 className="mt-4 font-serif text-3xl font-bold text-[#20232B] sm:text-4xl">
              {viewMode === 'login'
                ? 'Welcome Back'
                : viewMode === 'forgot'
                  ? 'Reset Your Password'
                  : 'Set a New Password'}
            </h1>
            <p className="mt-2 text-sm text-[#737783]">
              {viewMode === 'login'
                ? 'Sign in to access your CALENDRA atelier profile and saved sessions.'
                : viewMode === 'forgot'
                  ? 'Enter your email address and we will send password reset instructions.'
                  : 'Choose a strong new password for your CALENDRA account.'}
            </p>
          </div>

          {redirectMessage && !errorMessage && !successMessage && (
            <div
              role="status"
              className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#C5A46D]/45 bg-[#FBF6EC] px-4 py-3 text-xs font-medium text-[#7A5E21]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
              <span>{redirectMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mt-6 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {viewMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4" noValidate>
              {/* Email Address */}
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Email Address
                </span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm font-medium text-[#20232B] transition-colors focus:border-[#5276D8] focus:bg-white focus:outline-none"
                  />
                </div>
              </label>

              {/* Password */}
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Password
                </span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-11 text-sm font-medium text-[#20232B] transition-colors focus:border-[#5276D8] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#737783] transition-colors hover:text-[#20232B]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>

              {/* Remember Me + Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#20232B]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E8E5DF] accent-[#4F75D8]"
                  />
                  Remember Me
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode('forgot');
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="font-semibold text-[#4F75D8] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#20232B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm ring-1 ring-[#C5A46D]/45 transition-all hover:-translate-y-0.5 hover:bg-[#4F75D8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#C5A46D]" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Login
                    <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                  </>
                )}
              </button>
            </form>
          ) : viewMode === 'forgot' ? (
            <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4" noValidate>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Email Address
                </span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm font-medium text-[#20232B] transition-colors focus:border-[#5276D8] focus:bg-white focus:outline-none"
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4F75D8] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm transition-all hover:bg-[#20232B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Reset Link...
                  </>
                ) : (
                  <>Send Reset Link</>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewMode('login');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#737783] hover:text-[#20232B]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="mt-6 space-y-4" noValidate>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  New Password
                </span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 chars, letter & number"
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-11 text-sm font-medium text-[#20232B] transition-colors focus:border-[#5276D8] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#737783] transition-colors hover:text-[#20232B]"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Confirm New Password
                </span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm font-medium text-[#20232B] transition-colors focus:border-[#5276D8] focus:bg-white focus:outline-none"
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#20232B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm ring-1 ring-[#C5A46D]/45 transition-all hover:bg-[#4F75D8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#C5A46D]" />
                    Updating Password...
                  </>
                ) : (
                  <>Update Password</>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClearResetToken?.();
                  setResetToken('');
                  setViewMode('login');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#737783] hover:text-[#20232B]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Login
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#E8E5DF] pt-5 text-center text-xs text-[#737783]">
            New to CALENDRA?{' '}
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="font-semibold text-[#4F75D8] hover:underline"
            >
              Create an account
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
