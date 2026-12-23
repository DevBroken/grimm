import { Link } from 'react-router-dom';
import { formatDate, formatRuntime, tmdbImage } from '@lib/utils.js';
import '@styles/EpisodeCard.css';

export default function EpisodeCard({ episode, seasonNumber }) {
    const still = tmdbImage(episode.still_path, 'w500');
    return (
        <article className="card episode-card">
            <Link to={`/ver/${seasonNumber}/${episode.episode_number}`} aria-label={`Ver episodio ${episode.episode_number}: ${episode.name}`}>
                {still
                    ? <img src={still} alt={`Escena del episodio ${episode.episode_number}: ${episode.name}`} loading="lazy" />
                    : <div className="card-placeholder" aria-hidden="true">{episode.episode_number}</div>}
            </Link>
            <div className="card-body">
                <p className="eyebrow">E{episode.episode_number} · {formatDate(episode.air_date)}{episode.runtime ? ` · ${formatRuntime(episode.runtime)}` : ''}</p>
                <h3>
                    <Link to={`/ver/${seasonNumber}/${episode.episode_number}`}>{episode.name}</Link>
                    {typeof episode.vote_average === 'number' && episode.vote_average > 0 && (
                        <span className="rating">★ {episode.vote_average.toFixed(1)}</span>
                    )}
                </h3>
                <p className="muted line-clamp">{episode.overview || 'Sin sinopsis disponible.'}</p>
            </div>
        </article>
    );
}
