import { AuthUser, UserSessionInfo } from '../types/calendar';

export class AuthApiError extends Error {
  status: number;
  details?: { field: string; message: string }[];

  constructor(
    status: number,
    message: string,
    details?: { field: string; message: string }[]
  ) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const CSRF_COOKIE_NAME = 'calendra_csrf';

function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const entry of cookies) {
    const eqIdx = entry.indexOf('=');
    if (eqIdx === -1) continue;
    const name = entry.slice(0, eqIdx).trim();
    if (name === CSRF_COOKIE_NAME) {
      return decodeURIComponent(entry.slice(eqIdx + 1));
    }
  }
  return null;
}

async function ensureCsrfToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh) {
    const existing = readCsrfCookie();
    if (existing) return existing;
  }
  const response = await fetch('/api/auth/csrf', {
    method: 'GET',
    credentials: 'include',
  });
  if (!response.ok) {
    throw new AuthApiError(response.status, 'Unable to initialize CSRF protection.');
  }
  const data = (await response.json()) as { csrfToken?: string };
  if (!data.csrfToken) {
    throw new AuthApiError(500, 'Missing CSRF token from server.');
  }
  return data.csrfToken;
}

async function requestAuthJson<T>(
  url: string,
  options: RequestInit = {},
  retryCsrf = true
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const csrfToken = isMutation ? await ensureCsrfToken() : null;

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      ...(options.headers ?? {}),
    },
  });

  if (response.status === 403 && isMutation && retryCsrf) {
    await ensureCsrfToken(true);
    return requestAuthJson<T>(url, options, false);
  }

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    details?: { field: string; message: string }[];
  } & T;

  if (!response.ok) {
    const firstDetail = payload.details?.[0]?.message;
    throw new AuthApiError(
      response.status,
      firstDetail ?? payload.error ?? 'Authentication request failed.',
      payload.details
    );
  }

  return payload;
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const data = await requestAuthJson<{ user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function loginUser(input: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<AuthUser> {
  const data = await requestAuthJson<{ user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function logoutUser(): Promise<void> {
  await requestAuthJson<{ message: string }>('/api/auth/logout', {
    method: 'POST',
  });
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await requestAuthJson<{ user: AuthUser }>('/api/auth/me', {
      method: 'GET',
    });
    return data.user;
  } catch (err) {
    if (err instanceof AuthApiError && err.status === 401) {
      return null;
    }
    return null;
  }
}

export async function requestPasswordReset(email: string): Promise<string> {
  const data = await requestAuthJson<{ message: string }>(
    '/api/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  );
  return data.message;
}

export async function resetPasswordWithToken(input: {
  token: string;
  newPassword: string;
}): Promise<string> {
  const data = await requestAuthJson<{ message: string }>(
    '/api/auth/reset-password',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return data.message;
}

export async function updateProfile(input: {
  fullName: string;
  email: string;
}): Promise<{ user: AuthUser; emailVerificationSent?: boolean; message?: string }> {
  return requestAuthJson<{
    user: AuthUser;
    emailVerificationSent?: boolean;
    message?: string;
  }>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function verifyEmailToken(token: string): Promise<string> {
  const data = await requestAuthJson<{ message: string }>(
    '/api/auth/verify-email',
    {
      method: 'POST',
      body: JSON.stringify({ token }),
    }
  );
  return data.message;
}

export async function resendVerificationEmail(): Promise<string> {
  const data = await requestAuthJson<{ message: string }>(
    '/api/auth/resend-verification',
    { method: 'POST' }
  );
  return data.message;
}

export async function changeUserPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<string> {
  const data = await requestAuthJson<{ message: string }>(
    '/api/profile/change-password',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return data.message;
}

export async function fetchActiveSessions(): Promise<UserSessionInfo[]> {
  const data = await requestAuthJson<{ sessions: UserSessionInfo[] }>(
    '/api/profile/sessions',
    { method: 'GET' }
  );
  return data.sessions;
}

export async function revokeActiveSession(sessionId: string): Promise<string> {
  const data = await requestAuthJson<{ message: string }>(
    `/api/profile/sessions/${encodeURIComponent(sessionId)}`,
    { method: 'DELETE' }
  );
  return data.message;
}

export async function logoutAllOtherDevices(): Promise<string> {
  const data = await requestAuthJson<{ message: string }>(
    '/api/profile/logout-all',
    { method: 'POST' }
  );
  return data.message;
}
