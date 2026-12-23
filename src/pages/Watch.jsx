import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getEpisode, getSeason } from '@services/api.js';
import { useTmdb } from '@hooks/useTmdb.js';
import { formatDate, formatRuntime, getPlayerUrl, setLastWatched } from '@lib/utils.js';
import { ErrorState, Loading } from '@components/States.jsx';
import '@styles/Watch.css';

export default function Watch() {
    const { seasonNumber, episodeNumber } = useParams();
    const navigate = useNavigate();
    const s = Number(seasonNumber);
    const e = Number(episodeNumber);

    const ep = useTmdb(() => getEpisode(s, e), [s, e]);
    const season = useTmdb(() => getSeason(s), [s]);

    useEffect(() => {
        if (ep.data) setLastWatched({ season: s, episode: e, title: ep.data.name });
    }, [ep.data, s, e]);

    if (ep.loading || season.loading) return <Loading text="Preparando el reproductor…" />;
    if (ep.error) return <ErrorState error={ep.error} retry={ep.retry} />;
    if (season.error) return <ErrorState error={season.error} retry={season.retry} />;

    const episodes = season.data.episodes || [];
    const hasPrev = episodes.some((x) => x.episode_number === e - 1);
    const hasNext = episodes.some((x) => x.episode_number === e + 1);

    return (
        <div className="container page">
            <p className="eyebrow">
                <Link to={`/episodios/temporada/${s}`}>← Temporada {s}</Link>
            </p>
            <h1 className="page-title">T{s} · E{e} - {ep.data.name}</h1>
            <p className="muted">
                {formatDate(ep.data.air_date)}{ep.data.runtime ? ` · ${formatRuntime(ep.data.runtime)}` : ''}
                {ep.data.vote_average > 0 && ` · ★ ${ep.data.vote_average.toFixed(1)}`}
            </p>

            <div className="player-wrap">
                <iframe
                    key={getPlayerUrl(s, e)}
                    src={getPlayerUrl(s, e)}
                    title={`Reproductor: Grimm temporada ${s} episodio ${e}, ${ep.data.name}`}
                    allowFullScreen
                    referrerPolicy="origin"
                />
            </div>

            <div className="watch-nav">
                {hasPrev
                    ? <Link className="btn btn-ghost" to={`/ver/${s}/${e - 1}`}>← Episodio anterior</Link>
                    : <span />}
                <label className="episode-select">
                    <span>Ir al episodio</span>
                    <select
                        value={e}
                        onChange={(ev) => navigate(`/ver/${s}/${ev.target.value}`)}
                        aria-label="Seleccionar episodio de la temporada"
                    >
                        {episodes.map((x) => (
                            <option key={x.episode_number} value={x.episode_number}>
                                {x.episode_number}. {x.name}
                            </option>
                        ))}
                    </select>
                </label>
                {hasNext
                    ? <Link className="btn btn-ghost" to={`/ver/${s}/${e + 1}`}>Episodio siguiente →</Link>
                    : <span />}
            </div>

            <section aria-labelledby="synopsis-title" className="synopsis">
                <h2 id="synopsis-title">Sinopsis</h2>
                <p>{ep.data.overview || 'Sin sinopsis disponible para este episodio.'}</p>
            </section>
        </div>
    );
}
