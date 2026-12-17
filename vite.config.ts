import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const eliteProxyConfig = {
  target: 'https://api.eliteskyblock.com',
  changeOrigin: true,
  rewrite: (path: string) => path.replace(/^\/api\/elite/, ''),
  headers: {
    'User-Agent': 'SkyBlockLiquidHub/1.0.0 (+local)',
    Accept: 'application/json',
  },
  configure: (proxy: any) => {
    proxy.on('proxyReq', (proxyReq: any) => {
      proxyReq.setHeader('User-Agent', 'SkyBlockLiquidHub/1.0.0 (+local)');
      proxyReq.setHeader('Accept', 'application/json');
      proxyReq.removeHeader('origin');
      proxyReq.removeHeader('referer');
    });
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/elite': eliteProxyConfig,
    },
  },
  preview: {
    proxy: {
      '/api/elite': eliteProxyConfig,
    },
  },
});
