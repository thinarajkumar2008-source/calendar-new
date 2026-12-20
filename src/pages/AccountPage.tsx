import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { NavPage, UserSessionInfo } from '../types/calendar';
import { useAuth } from '../context/AuthContext';
import {
  AuthApiError,
  changeUserPassword,
  fetchActiveSessions,
  logoutAllOtherDevices,
  resendVerificationEmail,
  revokeActiveSession,
  updateProfile,
} from '../services/authApi';

interface AccountPageProps {
  onNavigate: (page: NavPage) => void;
  onStatusMessage?: (type: 'success' | 'error', text: string) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  onNavigate,
  onStatusMessage,
}) => {
  const { user, setUser, logout } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const [sessions, setSessions] = useState<UserSessionInfo[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionBusyId, setSessionBusyId] = useState<string | null>(null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
    }
  }, [user]);

  const loadSessions = useCallback(async () => {
    if (!user) return;
    setSessionsLoading(true);
    try {
      const list = await fetchActiveSessions();
      setSessions(list);
    } catch {
      // Non-fatal; protected session state handles expired sessions cleanly
    } finally {
      setSessionsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  if (!user) {
    return null;
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileSaving) return;

    setProfileError(null);
    setProfileSuccess(null);

    if (fullName.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    setProfileSaving(true);
    try {
      const result = await updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
      });
      setUser(result.user);
      const msg =
        result.message ?? 'Your account profile details have been updated.';
      setProfileSuccess(msg);
      onStatusMessage?.('success', msg);
    } catch (err) {
      const msg =
        err instanceof AuthApiError
          ? err.message
          : 'Unable to update your profile right now.';
      setProfileError(msg);
      onStatusMessage?.('error', msg);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleResendVerification = async () => {
    if (resendingVerification) return;
    setProfileError(null);
    setProfileSuccess(null);
    setResendingVerification(true);
    try {
      const msg = await resendVerificationEmail();
      setProfileSuccess(msg);
      onStatusMessage?.('success', msg);
    } catch (err) {
      const msg =
        err instanceof AuthApiError
          ? err.message
          : 'Unable to resend verification link right now.';
      setProfileError(msg);
      onStatusMessage?.('error', msg);
    } finally {
      setResendingVerification(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordSaving) return;

    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordError('New password must be at least 8 characters with letters and numbers.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      const msg = await changeUserPassword({ currentPassword, newPassword });
      setPasswordSuccess(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onStatusMessage?.('success', msg);
      await loadSessions();
    } catch (err) {
      const msg =
        err instanceof AuthApiError
          ? err.message
          : 'Unable to update your password right now.';
      setPasswordError(msg);
      onStatusMessage?.('error', msg);
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (sessionBusyId) return;
    setSessionBusyId(sessionId);
    try {
      const msg = await revokeActiveSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      onStatusMessage?.('success', msg);
    } catch (err) {
      const msg =
        err instanceof AuthApiError ? err.message : 'Could not revoke session.';
      onStatusMessage?.('error', msg);
    } finally {
      setSessionBusyId(null);
    }
  };

  const handleLogoutAllOthers = async () => {
    if (sessionBusyId) return;
    setSessionBusyId('all');
    try {
      const msg = await logoutAllOtherDevices();
      onStatusMessage?.('success', msg);
      await loadSessions();
    } catch (err) {
      const msg =
        err instanceof AuthApiError ? err.message : 'Could not sign out other devices.';
      onStatusMessage?.('error', msg);
    } finally {
      setSessionBusyId(null);
    }
  };

  const handleAccountLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      onStatusMessage?.('success', 'Signed out cleanly. Your session has ended.');
      onNavigate('home');
    } catch {
      onStatusMessage?.('error', 'Failed to sign out cleanly. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="relative overflow-hidden py-10 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-8 h-80 w-80 rounded-full bg-[#D8BC89]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 h-80 w-80 rounded-full bg-[#7BA0EC]/14 blur-3xl"
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Account Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="studio-card rounded-3xl p-6 shadow-[0_22px_55px_-24px_rgba(32,35,43,0.14)] sm:p-8"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#20232B] font-serif text-xl font-bold text-[#C5A46D] shadow-sm ring-1 ring-[#C5A46D]/45">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D]/45 bg-[#F7F1E5]/75 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8E6D23]">
                    <ShieldCheck className="h-3 w-3 text-[#C5A46D]" />
                    Protected Account
                  </div>
                  {user.emailVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Email Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-800">
                      <AlertCircle className="h-3 w-3" />
                      Verification Pending
                    </span>
                  )}
                </div>
                <h1 className="mt-1.5 font-serif text-2xl font-bold text-[#20232B] sm:text-3xl">
                  {user.fullName}
                </h1>
                <p className="text-xs font-medium text-[#737783]">
                  {user.email} · Joined {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#20232B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white ring-1 ring-[#C5A46D]/45 transition-all hover:bg-[#4F75D8]"
              >
                <CalendarDays className="h-3.5 w-3.5 text-[#C5A46D]" />
                Open Studio
              </button>
              <button
                type="button"
                onClick={handleAccountLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#FAF9F5] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#20232B] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LogOut className="h-3.5 w-3.5" />
                )}
                Logout
              </button>
            </div>
          </div>
        </motion.div>

        {/* Forms Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Profile Details */}
          <div className="studio-card rounded-3xl p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#4F75D8]" />
              <h2 className="font-serif text-xl font-bold text-[#20232B]">
                Profile Details
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#737783]">
              Update the name and email associated with your CALENDRA account.
            </p>

            {profileError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{profileError}</span>
              </div>
            )}

            {profileSuccess && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{profileSuccess}</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="mt-5 space-y-4" noValidate>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Full Name
                </span>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm font-medium text-[#20232B] focus:border-[#5276D8] focus:bg-white focus:outline-none"
                  />
                </div>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Email Address
                </span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737783]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] py-3 pl-10 pr-4 text-sm font-medium text-[#20232B] focus:border-[#5276D8] focus:bg-white focus:outline-none"
                  />
                </div>
              </label>

              {!user.emailVerified && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/75 px-3.5 py-2.5 text-xs text-amber-900">
                  <span>Please verify your email address to complete account verification.</span>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendingVerification}
                    className="font-semibold text-[#4F75D8] hover:underline disabled:opacity-60"
                  >
                    {resendingVerification ? 'Sending...' : 'Resend Verification Email'}
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={profileSaving}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#20232B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white ring-1 ring-[#C5A46D]/45 transition-all hover:bg-[#4F75D8] disabled:opacity-60"
              >
                {profileSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#C5A46D]" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
                    Save Profile
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Password Security */}
          <div className="studio-card rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#8A75D6]" />
                <h2 className="font-serif text-xl font-bold text-[#20232B]">
                  Change Password
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#737783] hover:text-[#20232B]"
              >
                {showPasswords ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Show
                  </>
                )}
              </button>
            </div>
            <p className="mt-1 text-xs text-[#737783]">
              Updating your password revokes sessions on all other devices.
            </p>

            {passwordError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="mt-5 space-y-3.5" noValidate>
              <label className="block space-y-1">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Current Password
                </span>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] px-4 py-2.5 text-sm font-medium text-[#20232B] focus:border-[#5276D8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  New Password
                </span>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 chars with letter & number"
                  className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] px-4 py-2.5 text-sm font-medium text-[#20232B] focus:border-[#5276D8] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#737783]">
                  Confirm New Password
                </span>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] px-4 py-2.5 text-sm font-medium text-[#20232B] focus:border-[#5276D8] focus:bg-white focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={passwordSaving}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[#4F75D8] px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-all hover:bg-[#20232B] disabled:opacity-60"
              >
                {passwordSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <>Update Password</>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Active Sessions Panel */}
        <div className="studio-card mt-6 rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Laptop className="h-4 w-4 text-[#C5A46D]" />
                <h2 className="font-serif text-xl font-bold text-[#20232B]">
                  Active Sessions
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#737783]">
                Server-managed HttpOnly cookie sessions active on your account.
              </p>
            </div>

            {sessions.length > 1 && (
              <button
                type="button"
                onClick={handleLogoutAllOthers}
                disabled={sessionBusyId === 'all'}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#FAF9F5] px-4 py-2 text-xs font-semibold text-[#20232B] hover:border-[#4F75D8]/50 hover:bg-white disabled:opacity-60"
              >
                Sign Out Other Devices
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {sessionsLoading ? (
              <div className="flex items-center gap-2 py-4 text-xs text-[#737783]">
                <Loader2 className="h-4 w-4 animate-spin text-[#4F75D8]" />
                Loading active sessions...
              </div>
            ) : sessions.length === 0 ? (
              <p className="text-xs text-[#737783]">No active sessions found.</p>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-[#E8E5DF] bg-[#FAF9F5] px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#20232B]">
                        {session.userAgent ? session.userAgent.slice(0, 72) : 'Web Browser Session'}
                      </span>
                      {session.isCurrent && (
                        <span className="rounded-full bg-[#EEF3FC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4F75D8]">
                          Current Session
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#737783]">
                      Started {new Date(session.createdAt).toLocaleString()} · Expires{' '}
                      {new Date(session.expiresAt).toLocaleDateString()}
                    </p>
                  </div>

                  {!session.isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      disabled={sessionBusyId === session.id}
                      className="inline-flex items-center gap-1 self-start rounded-full border border-[#E8E5DF] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#737783] hover:border-red-200 hover:text-red-700 sm:self-auto"
                    >
                      <Trash2 className="h-3 w-3" />
                      Revoke
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
