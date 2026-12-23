import { Link } from 'react-router-dom';
import { tmdbImage } from '@lib/utils.js';

export default function SeasonCard({ season }) {
    const poster = tmdbImage(season.poster_path, 'w342');
    const href = `/episodios/temporada/${season.season_number}`;
    return (
        <article className="card card-poster">
            <Link to={href} aria-label={`Ir a la temporada ${season.season_number}`}>
                {poster
                    ? <img src={poster} alt={`Portada de la temporada ${season.season_number}`} loading="lazy" />
                    : <div className="card-placeholder" aria-hidden="true">T{season.season_number}</div>}
            </Link>
            <div className="card-body">
                <p className="eyebrow">
                    {season.episode_count} episodios{season.air_date ? ` · ${season.air_date.slice(0, 4)}` : ''}
                </p>
                <h3><Link to={href}>Temporada {season.season_number}</Link></h3>
                <p className="muted line-clamp">{season.overview || 'Sin sinopsis de temporada.'}</p>
            </div>
        </article>
    );
}
