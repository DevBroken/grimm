import { TMDB_ID } from '@lib/utils.js';

// Único punto de acceso a TMDB: siempre vía /api/tmdb (proxy serverless).
// Nunca se expone TMDB_API_KEY en el frontend.
async function request(endpoint) {
    const res = await fetch(`/api/tmdb?path=${encodeURIComponent(endpoint)}`);

    // Vite responde el index.html de la SPA si nadie sirve /api (solo `pnpm dev`
    // sin `vercel dev`). Eso llega con status 200 pero no es JSON: hay que
    // tratarlo como error, no como un objeto vacío.
    if (!res.headers.get('content-type')?.includes('application/json')) {
        throw new Error(
            'El proxy /api/tmdb no respondió con JSON. En desarrollo lo sirve Vite desde vite.config.js, revisa la consola del servidor.'
        );
    }

    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw new Error(data?.error || `Error ${res.status} al cargar datos de TMDB`);
    return data;
}

const LANG = 'language=es-ES';
export const getShow = () => request(`/tv/${TMDB_ID}?${LANG}`);
export const getSeason = (season) => request(`/tv/${TMDB_ID}/season/${season}?${LANG}`);
export const getEpisode = (season, episode) =>
    request(`/tv/${TMDB_ID}/season/${season}/episode/${episode}?${LANG}`);
export const getAggregateCredits = () => request(`/tv/${TMDB_ID}/aggregate_credits?${LANG}`);
export const getPerson = (id) =>
    request(`/person/${id}?${LANG}&append_to_response=combined_credits`);
export const getShowImages = () => request(`/tv/${TMDB_ID}/images?include_image_language=es,en,pt,fr,de,it,null`);
export const getSeasonImages = (season) =>
    request(`/tv/${TMDB_ID}/season/${season}/images?include_image_language=es,en,pt,fr,de,it,null`);

// Galería completa en una sola carga: imágenes de la serie, pósters de temporada
// y la still principal de cada episodio (desde los datos de temporada, sin
// pedir el endpoint de imágenes episodio por episodio).
export async function getGallery() {
    const seasons = [1, 2, 3, 4, 5, 6];
    const [show, seasonImages, seasonData] = await Promise.all([
        getShowImages(),
        Promise.allSettled(seasons.map((s) => getSeasonImages(s))),
        Promise.allSettled(seasons.map((s) => getSeason(s))),
    ]);

    const images = [];
    const seen = new Set();
    function add(image, kind, origin, season) {
        const path = image?.file_path || image?.path;
        if (!path || seen.has(path)) return;
        seen.add(path);
        images.push({
            path,
            kind,
            origin,
            season,
            lang: image.iso_639_1 || null,
            width: image.width || null,
            height: image.height || null,
        });
    }

    for (const image of show.backdrops || []) add(image, 'backdrop', 'Serie', null);
    for (const image of show.posters || []) add(image, 'poster', 'Serie', null);
    for (const image of show.logos || []) add(image, 'logo', 'Serie', null);

    seasonImages.forEach((result, i) => {
        if (result.status !== 'fulfilled') return;
        for (const image of result.value.posters || []) add(image, 'poster', `Temporada ${seasons[i]}`, seasons[i]);
    });

    seasonData.forEach((result, i) => {
        if (result.status !== 'fulfilled') return;
        for (const episode of result.value.episodes || []) {
            if (!episode.still_path) continue;
            add(
                { file_path: episode.still_path },
                'still',
                `T${seasons[i]} E${episode.episode_number} · ${episode.name || ''}`.trim(),
                seasons[i]
            );
        }
    });

    return images;
}
