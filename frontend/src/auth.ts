import { createClient, Session } from '@supabase/supabase-js';

// Vite exposes env vars via import.meta.env (set in frontend/.env or the hosting dashboard).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail loudly instead of silently pointing at a non-existent project,
  // which surfaces in the UI only as an opaque "Failed to fetch".
  console.error('ReflexNet: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. Auth will not work.');
}

export const supabase = createClient(
  supabaseUrl || 'https://missing-supabase-url.invalid',
  supabaseAnonKey || 'missing-anon-key'
);

// Backend proxy base URL (no trailing slash). Defaults to the local dev server.
export const API_BASE_URL = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:5000').replace(/\/+$/, '');

/** Turns low-level network failures into a message a user can act on. */
export function friendlyNetworkError(message: string | undefined, service = 'the authentication server'): string {
  if (!message) return 'Something went wrong. Please try again.';
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
    return `Couldn't reach ${service}. Check your internet connection, disable ad/tracker blockers or VPN for this site, or try another network.`;
  }
  return message;
}

let currentSession: Session | null = null;

export async function initAuth(onAuthStateChange: (session: Session | null) => void) {
  // Check active session on load
  const { data: { session } } = await supabase.auth.getSession();
  currentSession = session;
  onAuthStateChange(session);

  // Listen for changes
  supabase.auth.onAuthStateChange((_event, session) => {
    currentSession = session;
    onAuthStateChange(session);
  });
}

export function getSessionToken(): string | null {
  return currentSession?.access_token || null;
}
