import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function loadLocalEnv() {
  for (const file of ['.env.local', '.env']) {
    const full = path.resolve(process.cwd(), file);
    if (!fs.existsSync(full)) continue;
    for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    }
  }
}

function syntaxleApiPlugin(): Plugin {
  return {
    name: 'syntaxle-dev-api',
    configureServer(server) {
      loadLocalEnv();
      server.middlewares.use('/api/daily', async (req, res) => {
        try {
          const { handleGetDaily } = await server.ssrLoadModule('/server/handlers.ts');
          const url = new URL(req.url ?? '/', 'http://localhost');
          const result = await handleGetDaily(url.searchParams.get('lang'));
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.body));
        } catch (err) {
          console.error(err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Dev API error' }));
        }
      });

      server.middlewares.use('/api/guess', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.from(chunk));
          }
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          const { handlePostGuess } = await server.ssrLoadModule('/server/handlers.ts');
          const clientIp = req.socket.remoteAddress ?? 'local';
          const result = await handlePostGuess(body, clientIp);
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.body));
        } catch (err) {
          console.error(err);
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Invalid request' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), syntaxleApiPlugin()],
});
