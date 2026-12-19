import { Buffer } from 'node:buffer';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const isPublicSupabaseKey = (key: string) => {
  if (key.startsWith('sb_publishable_')) return true;
  const segments = key.split('.');
  if (segments.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(segments[1], 'base64url').toString('utf8'));
    return payload.role === 'anon';
  } catch {
    return false;
  }
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const supabaseUrl = env.VITE_SUPABASE_URL || '';
  const supabaseKey = env.VITE_SUPABASE_ANON_KEY || '';

  if (supabaseKey && !isPublicSupabaseKey(supabaseKey)) {
    throw new Error('VITE_SUPABASE_ANON_KEY must be a public anon or publishable key, never a service-role or secret key.');
  }

  if (mode === 'production') {
    let isSecureUrl = false;
    if (supabaseUrl) {
      try {
        isSecureUrl = new URL(supabaseUrl).protocol === 'https:';
      } catch {
        isSecureUrl = false;
      }
    }

    if (supabaseUrl && !isSecureUrl) {
      throw new Error('VITE_SUPABASE_URL must be a valid HTTPS URL in production.');
    }
    if (!supabaseUrl || !supabaseKey) {
      console.warn(
        'Supabase environment is incomplete; the production build will continue, but sign-in, saved orders, and admin data will be unavailable until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured.'
      );
    }
  }

  return {
    plugins: [react()],
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
