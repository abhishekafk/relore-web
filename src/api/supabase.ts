import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://zdloamijqkwjmfudnuqv.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkbG9hbWlqcWt3am1mdWRudXF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg3MTg3MTEsImV4cCI6MjEwNDI5NDcxMX0.vzFbVjFKG_I3L_e0MHVSPPUiv6MIGIi9xMKuOLNGl0E';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});

/**
 * Returns current access token if user is signed in, or null.
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token || null;
  } catch {
    return null;
  }
}
