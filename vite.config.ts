import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// @ts-expect-error JS serverless handler reused for dev/preview middleware
import eliteProxyHandler from './api/elite-proxy.js';

function eliteApiProxyPlugin() {
  const attach = (middlewares: any) => {
    middlewares.use('/api/elite', (req: any, res: any) => {
      const fullUrl =
        typeof req.originalUrl === 'string' && req.originalUrl.startsWith('/api/elite')
          ? req.originalUrl
          : `/api/elite${req.url || ''}`;
      const wrappedReq = {
        method: req.method,
        url: fullUrl,
        query: {},
      };
      const wrappedRes = {
        setHeader(name: string, value: string) {
          res.setHeader(name, value);
        },
        status(code: number) {
          res.statusCode = code;
          return {
            json(payload: unknown) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(payload));
            },
            send(body: string) {
              res.end(body);
            },
          };
        },
      };
      Promise.resolve(eliteProxyHandler(wrappedReq, wrappedRes)).catch(() => {
        if (!res.headersSent) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Local Elite proxy middleware failed' }));
        }
      });
    });
  };

  return {
    name: 'elite-api-proxy',
    configureServer(server: any) {
      attach(server.middlewares);
    },
    configurePreviewServer(server: any) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), eliteApiProxyPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('framer-motion')) return 'vendor-motion';
            if (id.includes('lucide-react')) return 'vendor-icons';
            return 'vendor';
          }
        },
      },
    },
  },
});
