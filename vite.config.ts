import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { defineConfig, Plugin } from 'vite';

function apiRouterPlugin(): Plugin {
  return {
    name: 'enterprise-api-router',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/v1/')) {
          return next();
        }

        try {
          const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost:3000'}`);
          let pathname = urlObj.pathname.replace(/\/$/, '');
          if (!pathname) pathname = '/api/v1';

          const relativePath = pathname.replace(/^\/api\/v1/, '');
          const segments = relativePath.split('/').filter(Boolean);

          let routeFile = '';
          let params: Record<string, string> = {};

          // 1. Direct match check
          const directFile = segments.length === 0 
            ? '/src/app/api/v1/route.ts' 
            : `/src/app/api/v1/${segments.join('/')}/route.ts`;

          if (fs.existsSync(path.join(process.cwd(), directFile))) {
            routeFile = directFile;
          } else {
            // 2. Dynamic [id] match check
            // E.g. /vehicles/veh-123 -> /src/app/api/v1/vehicles/[id]/route.ts
            // E.g. /vehicles/veh-123/availability -> /src/app/api/v1/vehicles/[id]/availability/route.ts
            // E.g. /categories/cat-123 -> /src/app/api/v1/categories/[id]/route.ts
            const baseApiDir = path.join(process.cwd(), 'src/app/api/v1');
            
            // Try matching 1 segment dynamic route:
            if (segments.length === 2) {
              const dynFile = `/src/app/api/v1/${segments[0]}/[id]/route.ts`;
              if (fs.existsSync(path.join(process.cwd(), dynFile))) {
                routeFile = dynFile;
                params = { id: segments[1] };
              }
            } else if (segments.length === 3) {
              const dynFile = `/src/app/api/v1/${segments[0]}/[id]/${segments[2]}/route.ts`;
              if (fs.existsSync(path.join(process.cwd(), dynFile))) {
                routeFile = dynFile;
                params = { id: segments[1] };
              }
            }
          }

          if (!routeFile) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({
              success: false,
              message: `API Route handler not found for ${pathname}`,
              error: { code: 'NOT_FOUND' },
              timestamp: new Date().toISOString(),
            }));
          }

          let routeModule;
          try {
            routeModule = await server.ssrLoadModule(routeFile);
          } catch (loadErr: any) {
            console.error(`[API Router] Error loading route module ${routeFile}:`, loadErr);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({
              success: false,
              message: loadErr.message || `Failed to load route file ${routeFile}`,
              error: { code: 'LOAD_ERROR' },
              timestamp: new Date().toISOString(),
            }));
          }

          const method = (req.method || 'GET').toUpperCase();
          const handler = routeModule[method];

          if (typeof handler !== 'function') {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({
              success: false,
              message: `Method ${method} not allowed on ${pathname}`,
              error: { code: 'METHOD_NOT_ALLOWED' },
              timestamp: new Date().toISOString(),
            }));
          }

          let bodyData: any = null;
          if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            const buffers: Uint8Array[] = [];
            for await (const chunk of req) {
              buffers.push(chunk);
            }
            if (buffers.length > 0) {
              bodyData = Buffer.concat(buffers).toString('utf-8');
            }
          }

          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (v !== undefined) {
              if (Array.isArray(v)) {
                v.forEach(val => headers.append(k, val));
              } else {
                headers.set(k, v);
              }
            }
          }

          const webReq = new Request(urlObj.href, {
            method,
            headers,
            body: bodyData ? bodyData : undefined,
          });

          const response: Response = await handler(webReq, { params });

          res.statusCode = response.status || 200;
          response.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });

          if (!res.getHeader('Content-Type')) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
          }

          const responseText = await response.text();
          res.end(responseText);
        } catch (err: any) {
          console.error(`[API Router Error]`, err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({
            success: false,
            message: err.message || 'Internal server error in API route',
            error: { code: 'INTERNAL_ERROR' },
            timestamp: new Date().toISOString(),
          }));
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [apiRouterPlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@prisma': path.resolve(__dirname, './prisma'),
        'next/server': path.resolve(__dirname, './src/utils/next-response.ts'),
        'next': path.resolve(__dirname, './src/utils/next-response.ts'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
