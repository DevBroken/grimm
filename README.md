# Grimm - El Diario de la Tía Marie

Web temática de *Grimm* (TMDB `39351`): Vite + React + React Router, CSS nativo,
proxy seguro TMDB con Vercel Serverless Functions y bestiario local en JSON.

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local   # rellena TMDB_API_KEY (solo servidor) y, si quieres, VITE_PLAYER_BASE_URL
pnpm dev
```

En desarrollo, Vite sirve `/api/tmdb` desde `vite.config.js` reutilizando la misma función `api/tmdb.js` y leyendo `.env.local`. No hace falta `vercel dev` en local.

En Vercel, crea la variable `TMDB_API_KEY` en *Settings → Environment Variables*.
`VITE_PLAYER_BASE_URL` también debe redeplegarse tras cambiarla (es variable de build del cliente).

## Rutas

| Ruta | Contenido |
|---|---|
| `/` | Inicio: hero, temporadas, «continuar viendo» y bestiario destacado |
| `/episodios`, `/episodios/temporada/:seasonNumber` | Temporadas y capítulos |
| `/ver/:seasonNumber/:episodeNumber` | Reproductor + anterior/siguiente + sinopsis |
| `/wesen`, `/wesen/:slug` | Bestiario desde `src/data/wesen.json` (buscador + filtro) |
| `/elenco`, `/elenco/:idSlug` | Elenco (`aggregate_credits`) y ficha (`/person/{id}`) |

## Notas

- La clave de TMDB **nunca** llega al navegador: `src/services/api.js` llama a `/api/tmdb`, que valida la ruta (solo serie 39351/personas) e inyecta la clave.
- Para añadir Wesen, edita `src/data/wesen.json` (`image: null` muestra un emblema; rellena la URL para mostrar retrato).
- Atribución TMDB obligatoria en el footer.
