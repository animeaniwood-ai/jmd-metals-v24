import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isProduction = import.meta.env.PROD || import.meta.env.VITE_APP_ENV === 'production';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('placeholder') &&
  !supabaseAnonKey.includes('placeholder')
);

// Fallback in-memory storage for development only when Supabase credentials are not yet entered
class LocalAuthStorage {
  private usersKey = 'jmd_local_users';
  private sessionKey = 'jmd_local_session';
  private profilesKey = 'jmd_local_profiles';

  getUsers(): any[] {
    if (isProduction) return [];
    try {
      const data = localStorage.getItem(this.usersKey);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveUsers(users: any[]) {
    if (isProduction) return;
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  getSession(): any | null {
    if (isProduction) return null;
    try {
      const data = localStorage.getItem(this.sessionKey);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  saveSession(session: any | null) {
    if (isProduction) return;
    if (session) {
      localStorage.setItem(this.sessionKey, JSON.stringify(session));
    } else {
      localStorage.removeItem(this.sessionKey);
    }
  }

  clearSession() {
    try {
      localStorage.removeItem(this.sessionKey);
    } catch {
      // ignore
    }
  }

  getProfiles(): Record<string, any> {
    if (isProduction) return {};
    try {
      const data = localStorage.getItem(this.profilesKey);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  getProfile(userId: string): any | null {
    if (isProduction) return null;
    const profiles = this.getProfiles();
    return profiles[userId] || null;
  }

  saveProfile(userId: string, profile: any) {
    if (isProduction) return;
    const profiles = this.getProfiles();
    profiles[userId] = { ...profiles[userId], ...profile, updatedAt: new Date().toISOString() };
    localStorage.setItem(this.profilesKey, JSON.stringify(profiles));
  }
}

export const localAuthStorage = new LocalAuthStorage();

export let supabase: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.warn('Failed to initialize Supabase client:', err);
    supabase = null;
  }
}
