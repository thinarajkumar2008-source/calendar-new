import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { NavPage } from '../types/calendar';
import { AuthApiError, registerUser } from '../services/authApi';
import { useAuth } from '../context/AuthContext';

interface RegisterPageProps {
  onNavigate: (page: NavPage) => void;
  onAuthSuccess?: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigate,
  onAuthSuccess,
}) => {
  const { setUser } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validateClient = (): string | null => {
    if (fullName.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return 'Password must include at least one letter and one number.';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match. Please confirm your password.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const validationError = validateClient();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const createdUser = await registerUser({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });
      setUser(createdUser);
      setSuccessMessage(
        `Account created successfully! Welcome to CALENDRA, ${createdUser.fullName}.`
      );
      window.setTimeout(() => {
        if (onAuthSuccess) {
          onAuthSuccess();
        } else {
          onNavigate('create');
        }
      }, 750);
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
              Join CALENDRA Atelier
            </div>
            <h1 className="mt-4 font-serif text-3xl font-bold text-[#20232B] sm:text-4xl">
              Create Your Account
            </h1>
            <p className="mt-2 text-sm text-[#737783]">
              Every month has its own story. Save your personal profile and craft bespoke calendars.
            </p>
          </div>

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

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {/* Full Name */}
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                Full Name
              </span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm font-medium text-[#20232B] transition-colors focus:border-[#5276D8] focus:bg-white focus:outline-none"
                />
              </div>
            </label>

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
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 chars with letter & number"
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

            {/* Confirm Password */}
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                Confirm Password
              </span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-11 text-sm font-medium text-[#20232B] transition-colors focus:border-[#5276D8] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#737783] transition-colors hover:text-[#20232B]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#20232B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm ring-1 ring-[#C5A46D]/45 transition-all hover:-translate-y-0.5 hover:bg-[#4F75D8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C5A46D]" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-[#E8E5DF] pt-5 text-center text-xs text-[#737783]">
            Already have a CALENDRA account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-semibold text-[#4F75D8] hover:underline"
            >
              Sign in here
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
