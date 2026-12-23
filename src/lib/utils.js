export const TMDB_ID = 39351;
const IMG = 'https://image.tmdb.org/t/p';

export const tmdbImage = (path, size = 'w500') => (path ? `${IMG}/${size}${path}` : null);

export function slugify(text = '') {
    return text
        .normalize('NFD').replace(/[̀-ͯ]/g, '') // quita diacríticos (á -> a)
        .toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// "/elenco/12345-david-giuntoli" -> 12345
export const parseIdSlug = (value = '') => parseInt(value, 10) || null;

export const formatDate = (date) =>
    date ? new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T00:00:00`)) : '-';

export const formatRuntime = (min) => (min ? `${min} min` : '-');

// --- Reproductor parametrizable ---
// VITE_PLAYER_BASE_URL puede ser plantilla: ".../{tmdbId}/{season}/{episode}"
// o base: se le añade "/tv/{tmdbId}/{season}/{episode}".
const DEFAULT_PLAYER = 'https://facilitoplay.com/e/serie/{tmdbId}/{season}/{episode}';

export function getPlayerUrl(season, episode) {
    const base = (import.meta.env.VITE_PLAYER_BASE_URL || '').trim() || DEFAULT_PLAYER;
    if (base.includes('{')) {
        return base.replaceAll('{tmdbId}', TMDB_ID).replaceAll('{season}', season).replaceAll('{episode}', episode);
    }
    return `${base.replace(/\/$/, '')}/tv/${TMDB_ID}/${season}/${episode}`;
}

// --- Continuar viendo (localStorage, sin backend) ---
const KEY = 'grimm:continue-watching';
export const getLastWatched = () => {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};
export const setLastWatched = (value) => localStorage.setItem(KEY, JSON.stringify(value));
