import { Link, useParams } from 'react-router-dom';
import { getPerson } from '@services/api.js';
import { useTmdb } from '@hooks/useTmdb.js';
import { formatDate, parseIdSlug, tmdbImage } from '@lib/utils.js';
import { ErrorState, Loading } from '@components/States.jsx';

export default function CastDetail() {
    const { idSlug } = useParams();
    const id = parseIdSlug(idSlug);
    const { data: person, loading, error, retry } = useTmdb(() => getPerson(id), [id]);

    if (!id) return <div className="container page state" role="alert"><h1>Elenco no encontrado</h1><Link className="btn" to="/elenco">Volver al elenco</Link></div>;
    if (loading) return <Loading text="Abriendo la ficha del actor…" />;
    if (error) return <ErrorState error={error} retry={retry} />;

    const photo = tmdbImage(person.profile_path, 'w500');
    const known = [...(person.combined_credits?.cast || [])]
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 12);

    return (
        <div className="container page">
            <p className="eyebrow"><Link to="/elenco">← Elenco</Link></p>
            <div className="detail-grid">
                <div>
                    {photo
                        ? <img className="detail-img" src={photo} alt={`Foto de ${person.name}`} loading="lazy" />
                        : <div className="wesen-emblem big" aria-hidden="true">{person.name.slice(0, 2).toUpperCase()}</div>}
                </div>
                <div>
                    <p className="eyebrow gold">{person.known_for_department || 'Interpretación'}</p>
                    <h1 className="page-title">{person.name}</h1>
                    <dl className="facts">
                        <div><dt>Nacimiento</dt><dd>{formatDate(person.birthday)}</dd></div>
                        <div><dt>Lugar de nacimiento</dt><dd>{person.place_of_birth || '-'}</dd></div>
                        {person.deathday && <div><dt>Fallecimiento</dt><dd>{formatDate(person.deathday)}</dd></div>}
                        {person.homepage && <div><dt>Sitio web</dt><dd><a href={person.homepage} target="_blank" rel="noreferrer">Sitio oficial</a></dd></div>}
                    </dl>
                    <h2>Biografía</h2>
                    <p>{person.biography || 'Sin biografía disponible en TMDB.'}</p>
                </div>
            </div>

            {known.length > 0 && (
                <section aria-labelledby="known-title">
                    <h2 id="known-title" className="section-title">Trabajos conocidos</h2>
                    <div className="grid cards-4">
                        {known.map((work) => {
                            const poster = tmdbImage(work.poster_path, 'w185');
                            const title = work.title || work.name;
                            const year = (work.release_date || work.first_air_date || '').slice(0, 4);
                            return (
                                <article key={`${work.media_type}-${work.id}`} className="card">
                                    {poster
                                        ? <img src={poster} alt={`Póster de ${title}`} loading="lazy" />
                                        : <div className="card-placeholder" aria-hidden="true">{title?.slice(0, 2).toUpperCase()}</div>}
                                    <div className="card-body">
                                        <h3>{title}</h3>
                                        <p className="eyebrow">{work.media_type === 'tv' ? 'Serie' : 'Película'}{year ? ` · ${year}` : ''}{work.character ? ` · ${work.character}` : ''}</p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            )}
        </div>
    );
}
