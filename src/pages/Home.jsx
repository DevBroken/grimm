import { Link } from 'react-router-dom';
import { getShow } from '@services/api.js';
import { useTmdb } from '@hooks/useTmdb.js';
import { getLastWatched, tmdbImage } from '@lib/utils.js';
import { ErrorState, Loading } from '@components/States.jsx';
import WesenCard from '@components/WesenCard.jsx';
import SeasonCard from '@components/SeasonCard.jsx';
import ExpandableText from '@components/ExpandableText.jsx';
import wesen from '@data/wesen.json';
import '@styles/Home.css';

export default function Home() {
    const { data: show, loading, error, retry } = useTmdb(getShow, []);
    if (loading) return <Loading text="Abriendo el diario…" />;
    if (error) return <ErrorState error={error} retry={retry} />;

    const backdrop = tmdbImage(show.backdrop_path, 'w780');
    const backdropSrcSet = show.backdrop_path
        ? `${tmdbImage(show.backdrop_path, 'w500')} 500w, ${tmdbImage(show.backdrop_path, 'w780')} 780w, ${tmdbImage(show.backdrop_path, 'w1280')} 1280w`
        : undefined;
    const seasons = (show.seasons || []).filter((s) => s.season_number > 0);
    const last = getLastWatched();

    return (
        <>
            <section className="hero">
                {backdrop && <img className="hero-bg" src={backdrop} srcSet={backdropSrcSet} sizes="100vw" fetchPriority="high" alt="" aria-hidden="true" />}
                <div className="hero-overlay" aria-hidden="true" />
                <div className="container hero-content">
                    <p className="eyebrow gold">
                        Serie{show.first_air_date ? ` · ${show.first_air_date.slice(0, 4)}` : ''}
                        {show.last_air_date ? ` - ${show.last_air_date.slice(0, 4)}` : ''}
                    </p>
                    <h1>{show.name || 'Grimm'}</h1>
                    <p className="hero-rating">
                        {typeof show.vote_average === 'number' && (
                            <>★ {show.vote_average.toFixed(1)}<span className="muted"> / 10 · {show.number_of_votes} votos</span></>
                        )}
                        {show.genres?.length > 0 && (
                            <><span className="sep" aria-hidden="true">◆</span>{show.genres.map((g) => g.name).join(' · ')}</>
                        )}
                    </p>
                    {show.overview && <ExpandableText text={show.overview} className="hero-overview" />}
                    <div className="hero-actions">
                        <Link className="btn" to="/episodios/temporada/1">Empezar a ver</Link>
                        <Link className="btn btn-ghost" to="/wesen">Explorar el Bestiario</Link>
                    </div>
                </div>
            </section>

            <div className="container page">
                {last && (
                    <section aria-labelledby="continue-title" className="continue-box">
                        <div>
                            <p className="eyebrow">Continuar viendo</p>
                            <h2 id="continue-title">Temporada {last.season} · Episodio {last.episode}{last.title ? ` - ${last.title}` : ''}</h2>
                        </div>
                        <Link className="btn" to={`/ver/${last.season}/${last.episode}`}>Seguir ▶</Link>
                    </section>
                )}

                <section aria-labelledby="seasons-title">
                    <h2 id="seasons-title" className="section-title">Temporadas</h2>
                    <div className="grid cards-3">
                        {seasons.map((s) => <SeasonCard key={s.id} season={s} />)}
                    </div>
                </section>

                <section aria-labelledby="wesen-title">
                    <div className="section-head">
                        <h2 id="wesen-title" className="section-title">Destacados del Bestiario</h2>
                        <Link to="/wesen">Ver todas las criaturas →</Link>
                    </div>
                    <div className="grid cards-3">
                        {wesen.slice(0, 3).map((w) => <WesenCard key={w.slug} wesen={w} />)}
                    </div>
                </section>
            </div>
        </>
    );
}
