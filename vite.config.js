import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tmdbHandler from './api/tmdb.js';

const srcDir = fileURLToPath(new URL('./src', import.meta.url));
const srcAlias = (name) => ({ find: `@${name}`, replacement: `${srcDir}/${name}` });

// En desarrollo queremos la clave de TMDB solo en el servidor de Vite.
// loadEnv con prefijo '' carga también las variables sin VITE_ (.env.local).
const env = loadEnv('development', process.cwd(), '');
process.env.TMDB_API_KEY ??= env.TMDB_API_KEY;

// Sirve la misma función de /api/tmdb dentro del servidor de Vite.
// En Vercel no hace falta: la plataforma ejecuta api/tmdb.js como función.
const tmdbDevApi = {
    name: 'grimm-tmdb-api',
    configureServer(server) {
        server.middlewares.use('/api/tmdb', (req, res, next) => {
            if (req.method !== 'GET') return next();
            const shim = {
                statusCode: 200,
                status(code) { this.statusCode = code; return this; },
                setHeader(key, value) { res.setHeader(key, value); },
                json(body) {
                    res.writeHead(this.statusCode, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(body));
                },
            };
            tmdbHandler(req, shim).catch(() => {
                if (!res.headersSent) {
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Error en el proxy de desarrollo' }));
                }
            });
        });
    },
};

export default defineConfig({
    plugins: [react(), tmdbDevApi],
    resolve: {
        // Alias de carpetas: @components/, @pages/, @services/, @hooks/,
        // @lib/, @styles/, @data/ y @ para entrar a src/ directamente.
        // Los específicos van primero para ganarle al genérico.
        alias: [
            srcAlias('components'),
            srcAlias('pages'),
            srcAlias('services'),
            srcAlias('hooks'),
            srcAlias('lib'),
            srcAlias('styles'),
            srcAlias('data'),
            { find: '@', replacement: srcDir },
        ],
    },
});
