import { getShow } from '@services/api.js';
import { useTmdb } from '@hooks/useTmdb.js';
import { ErrorState, Loading } from '@components/States.jsx';
import SeasonCard from '@components/SeasonCard.jsx';

export default function Episodes() {
    const { data: show, loading, error, retry } = useTmdb(getShow, []);
    if (loading) return <Loading text="Listando temporadas…" />;
    if (error) return <ErrorState error={error} retry={retry} />;

    const seasons = (show.seasons || []).filter((s) => s.season_number > 0);
    return (
        <div className="container page">
            <h1 className="page-title">Episodios</h1>
            <p className="muted">Seis temporadas en Portland. Elige una temporada para ver sus capítulos.</p>
            <div className="grid cards-3">
                {seasons.map((s) => <SeasonCard key={s.id} season={s} />)}
            </div>
        </div>
    );
}
