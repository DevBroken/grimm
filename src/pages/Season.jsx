import { Link, useParams } from 'react-router-dom';
import { getSeason } from '@services/api.js';
import { useTmdb } from '@hooks/useTmdb.js';
import { ErrorState, Loading } from '@components/States.jsx';
import EpisodeCard from '@components/EpisodeCard.jsx';
import '@styles/Season.css';

export default function Season() {
    const { seasonNumber } = useParams();
    const { data, loading, error, retry } = useTmdb(() => getSeason(seasonNumber), [seasonNumber]);
    if (loading) return <Loading text="Cargando episodios…" />;
    if (error) return <ErrorState error={error} retry={retry} />;

    const n = Number(seasonNumber);
    return (
        <div className="container page">
            <p className="eyebrow"><Link to="/episodios">← Todas las temporadas</Link></p>
            <h1 className="page-title">{data.name}</h1>
            {data.overview && <p className="lead">{data.overview}</p>}
            <nav className="season-nav" aria-label="Cambiar de temporada">
                {n > 1 && <Link className="btn btn-ghost" to={`/episodios/temporada/${n - 1}`}>← Temporada {n - 1}</Link>}
                {n < 6 && <Link className="btn btn-ghost" to={`/episodios/temporada/${n + 1}`}>Temporada {n + 1} →</Link>}
            </nav>
            <div className="grid cards-3">
                {(data.episodes || []).map((ep) => <EpisodeCard key={ep.id} episode={ep} seasonNumber={n} />)}
            </div>
        </div>
    );
}
