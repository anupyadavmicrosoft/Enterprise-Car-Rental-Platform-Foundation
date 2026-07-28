import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.config';

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-supabase.co';
const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export const supabaseAuthClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const COOKIE_NAMES = {
  ACCESS_TOKEN: 'enterprise_auth_token',
  REFRESH_TOKEN: 'enterprise_refresh_token',
  USER_ROLE: 'enterprise_user_role',
} as const;

export function setAuthCookies(token: string, refreshToken?: string, role?: string, rememberMe?: boolean) {
  if (typeof document === 'undefined') return;
  const maxAge = rememberMe ? 30 * 24 * 3600 : 24 * 3600;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';

  document.cookie = `${COOKIE_NAMES.ACCESS_TOKEN}=${token}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;
  if (refreshToken) {
    document.cookie = `${COOKIE_NAMES.REFRESH_TOKEN}=${refreshToken}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;
  }
  if (role) {
    document.cookie = `${COOKIE_NAMES.USER_ROLE}=${role}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;
  }
}

export function clearAuthCookies() {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAMES.ACCESS_TOKEN}=; path=/; max-age=0`;
  document.cookie = `${COOKIE_NAMES.REFRESH_TOKEN}=; path=/; max-age=0`;
  document.cookie = `${COOKIE_NAMES.USER_ROLE}=; path=/; max-age=0`;
}

export function getAuthCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}
