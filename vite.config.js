import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // The deployed API only allows the Vercel origin (CORS), so in dev we proxy
  // /api through the Vite server to keep requests same-origin.
  const apiProxyTarget =
    env.VITE_PROXY_TARGET || 'https://s2619-nova-market-api-backend.onrender.com';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      open: false,
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
