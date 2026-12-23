// Proxy seguro hacia TMDB. La API key vive solo en el servidor (process.env).
// Uso: GET /api/tmdb?path=/tv/39351/season/1%3Flanguage%3Des-ES
const BASE = 'https://api.themoviedb.org/3';

// Lista blanca: solo la serie 39351 y fichas de persona. Nada de proxy abierto.
const ALLOWED = [/^\/tv\/39351(\/|$)/, /^\/person\/\d+(\/|$)/];

export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });

    const key = process.env.TMDB_API_KEY;
    if (!key) return res.status(500).json({ error: 'TMDB_API_KEY no configurada en el servidor' });

    const raw = new URL(req.url, 'http://localhost').searchParams.get('path') || '';
    let path;
    try { path = decodeURIComponent(raw); } catch { path = raw; }

    const [pathname, query = ''] = path.split('?');
    if (!path.startsWith('/') || path.includes('..') || path.includes('\\') || path.includes('//')
            || !ALLOWED.some((re) => re.test(pathname))) {
        return res.status(400).json({ error: 'Ruta TMDB no permitida' });
    }

    // Se descarta cualquier api_key enviada por el cliente y se inyecta la del servidor.
    const params = new URLSearchParams(query);
    params.delete('api_key');
    params.set('api_key', key);

    try {
        const upstream = await fetch(`${BASE}${pathname}?${params}`);
        const data = await upstream.json().catch(() => ({}));
        res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
        return res.status(upstream.status).json(upstream.ok ? data : { error: data.status_message || 'Error de TMDB' });
    } catch {
        return res.status(502).json({ error: 'No se pudo contactar TMDB' });
    }
}
