// Use relative path for API calls in production, localhost in development
export const API_BASE = import.meta.env.VITE_API_BASE || 
  (import.meta.env.PROD ? '' : "http://localhost:5000");

// Types for authentication
export type AuthUser = {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  type: 'user' | 'guest';
  preferences?: {
    language?: string;
    theme?: string;
  };
  usageCount?: number;
  expiresAt?: string;
  upgradedFromGuest?: boolean;
};

export async function api(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  return res;
}

// Get current user/guest info
export async function getMe(): Promise<AuthUser | null> {
  try {
    const res = await api("/auth/me");
    if (!res.ok) return null;
    const data = await res.json();
    return data.user ?? null;
  } catch (error) {
    console.error('Failed to get user info:', error);
    return null;
  }
}

// Login user
export async function loginUser(email: string, password: string) {
  const res = await api("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
  return res;
}

// Signup user
export async function signupUser(fullName: string, email: string, password: string, guestSessionId?: string) {
  const res = await api("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ fullName, email, password, guestSessionId })
  });
  return res;
}

// Create guest session
export async function createGuestSession(preferences: { language?: string; theme?: string } = {}) {
  const res = await api("/auth/guest", {
    method: "POST",
    body: JSON.stringify({ preferences })
  });
  return res;
}

// Upgrade guest to full account
export async function upgradeGuestAccount(fullName: string, email: string, password: string) {
  const res = await api("/auth/upgrade", {
    method: "POST",
    body: JSON.stringify({ fullName, email, password })
  });
  return res;
}

// Logout
export async function logoutUser() {
  const res = await api("/auth/logout", {
    method: "POST"
  });
  return res;
}
