import { defineConfig, loadEnv } from 'vite';

// Supabase (*.supabase.co) is blocked by ISPs in India, so the browser never talks
// to it directly. All Supabase traffic goes through the same-origin path /sb:
//   - production: rewritten by Vercel (see vercel.json)
//   - local dev:  proxied by the Vite dev server (below)
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_SUPABASE_URL;

  return {
    server: target
      ? {
          proxy: {
            '/sb': {
              target,
              changeOrigin: true,
              secure: true,
              rewrite: (path) => path.replace(/^\/sb/, ''),
            },
          },
        }
      : undefined,
  };
});
