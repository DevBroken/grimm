import { Link, useSearchParams } from 'react-router-dom';
import { getAggregateCredits } from '@services/api.js';
import { useTmdb } from '@hooks/useTmdb.js';
import { slugify, tmdbImage } from '@lib/utils.js';
import { ErrorState, Loading } from '@components/States.jsx';
import '@styles/Cast.css';

const PAGE_SIZE = 15;

// Búsqueda sin mayúsculas ni acentos: «diana» encuentra a Diana en cualquier etapa.
function normalizeText(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

// Lista compacta de páginas: 1 … 4 5 6 … 12 (con máximo de números visibles).
function pageItems(current, total) {
    if (total <= 9) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = [...new Set([1, total, current - 1, current, current + 1]
        .filter((p) => p >= 1 && p <= total))].sort((a, b) => a - b);
    const items = [];
    let prev = 0;
    for (const p of pages) {
        if (p - prev > 1) items.push('…');
        items.push(p);
        prev = p;
    }
    return items;
}

export default function Cast() {
    const { data, loading, error, retry } = useTmdb(getAggregateCredits, []);
    const [searchParams, setSearchParams] = useSearchParams();

    // Filtros en la URL (?q=&foto=&genero=&episodios=): se pueden compartir y al cambiarlos se vuelve a la página 1.
    function setFilter(name, value) {
        const params = new URLSearchParams(searchParams);
        params.delete('page');
        if (!value || value === 'todos') params.delete(name);
        else params.set(name, value);
        setSearchParams(params);
    }

    function clearFilters() {
        setSearchParams({});
    }

    if (loading) return <Loading text="Reuniendo al elenco…" />;
    if (error) return <ErrorState error={error} retry={retry} />;

    // aggregate_credits: una entrada por actor con roles[], gender, profile_path y total_episode_count.
    const cast = [...(data.cast || [])].sort((a, b) => (b.total_episode_count || 0) - (a.total_episode_count || 0));

    const query = searchParams.get('q') || '';
    const photoFilter = ['con', 'sin'].includes(searchParams.get('foto')) ? searchParams.get('foto') : 'todos';
    // TMDB: gender 1 mujer, 2 hombre, 0 sin dato.
    const genderFilter = ['1', '2', '0'].includes(searchParams.get('genero')) ? searchParams.get('genero') : 'todos';
    const episodeFilter = ['varios', 'uno'].includes(searchParams.get('episodios')) ? searchParams.get('episodios') : 'todos';
    const hasFilters = query || photoFilter !== 'todos' || genderFilter !== 'todos' || episodeFilter !== 'todos';

    const needle = normalizeText(query.trim());
    const filtered = cast.filter((person) => {
        if (photoFilter === 'con' && !person.profile_path) return false;
        if (photoFilter === 'sin' && person.profile_path) return false;
        if (genderFilter !== 'todos' && String(person.gender ?? 0) !== genderFilter) return false;
        const episodes = person.total_episode_count || 0;
        if (episodeFilter === 'varios' && episodes <= 1) return false;
        if (episodeFilter === 'uno' && episodes !== 1) return false;
        if (needle) {
            const characters = (person.roles || []).map((r) => r.character).filter(Boolean).join(' ');
            if (!normalizeText(`${person.name} ${characters}`).includes(needle)) return false;
        }
        return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const requested = parseInt(searchParams.get('page'), 10) || 1;
    const page = Math.min(Math.max(1, requested), totalPages);
    const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    function goToPage(next) {
        const target = Math.min(Math.max(1, next), totalPages);
        const params = new URLSearchParams(searchParams);
        if (target === 1) params.delete('page');
        else params.set('page', String(target));
        setSearchParams(params);
        window.scrollTo({ top: 0 });
    }

    return (
        <div className="container page">
            <h1 className="page-title">Elenco</h1>
            <p className="muted">Ordenado por número de episodios, según TMDB.</p>

            <form className="cast-filters" role="search" onSubmit={(ev) => ev.preventDefault()}>
                <label>
                    <span>Buscar actor o personaje</span>
                    <input
                        type="search"
                        value={query}
                        onChange={(ev) => setFilter('q', ev.target.value)}
                        placeholder="Ejemplo: Diana, Burkhardt, Giuntoli…"
                        aria-describedby="cast-count"
                    />
                </label>
                <label>
                    <span>Foto</span>
                    <select value={photoFilter} onChange={(ev) => setFilter('foto', ev.target.value)} aria-label="Filtrar por foto">
                        <option value="todos">Todas las personas</option>
                        <option value="con">Con foto</option>
                        <option value="sin">Sin foto</option>
                    </select>
                </label>
                <label>
                    <span>Género</span>
                    <select value={genderFilter} onChange={(ev) => setFilter('genero', ev.target.value)} aria-label="Filtrar por género">
                        <option value="todos">Todas las personas</option>
                        <option value="1">Mujeres</option>
                        <option value="2">Hombres</option>
                        <option value="0">Sin dato en TMDB</option>
                    </select>
                </label>
                <label>
                    <span>Episodios</span>
                    <select value={episodeFilter} onChange={(ev) => setFilter('episodios', ev.target.value)} aria-label="Filtrar por número de episodios">
                        <option value="todos">Todos</option>
                        <option value="varios">Más de 1 episodio</option>
                        <option value="uno">Solo 1 episodio</option>
                    </select>
                </label>
            </form>

            <p id="cast-count" className="muted" role="status">
                {hasFilters ? `${filtered.length} de ${cast.length} actores coinciden con los filtros` : `${cast.length} actores`} · Página {page} de {totalPages}
                {hasFilters && (
                    <button type="button" className="cast-clear" onClick={clearFilters}>
                        Limpiar filtros
                    </button>
                )}
            </p>

            {filtered.length === 0 ? (
                <div className="state">
                    <p>Ninguna persona coincide con esos filtros. Prueba con otro nombre o personaje.</p>
                    <button type="button" className="btn btn-ghost" onClick={clearFilters}>
                        Limpiar filtros
                    </button>
                </div>
            ) : (
                <div className="grid cards-4">
                    {visible.map((person) => {
                        const photo = tmdbImage(person.profile_path, 'w342');
                        const characters = (person.roles || []).map((r) => r.character).filter(Boolean).join(' · ');
                        return (
                            <article key={person.id} className="card cast-card">
                                <Link to={`/elenco/${person.id}-${slugify(person.name)}`} aria-label={`Ver ficha de ${person.name}`}>
                                    {photo
                                        ? <img src={photo} alt={`Foto de ${person.name}`} loading="lazy" />
                                        : <div className="card-placeholder" aria-hidden="true">{person.name.slice(0, 2).toUpperCase()}</div>}
                                </Link>
                                <div className="card-body">
                                    <h3><Link to={`/elenco/${person.id}-${slugify(person.name)}`}>{person.name}</Link></h3>
                                    <p className="muted">{characters || '-'}</p>
                                    <p className="eyebrow cast-count">{person.total_episode_count} episodios</p>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {totalPages > 1 && (
                <nav className="pagination" aria-label="Paginación del elenco">
                    <button
                        type="button"
                        className="page-btn"
                        disabled={page === 1}
                        onClick={() => goToPage(page - 1)}
                    >
                        Anterior
                    </button>
                    {pageItems(page, totalPages).map((item, i) =>
                        item === '…'
                            ? <span key={`gap-${i}`} className="page-gap" aria-hidden="true">…</span>
                            : (
                                <button
                                    key={item}
                                    type="button"
                                    className={item === page ? 'page-btn current' : 'page-btn'}
                                    aria-current={item === page ? 'page' : undefined}
                                    aria-label={`Ir a la página ${item}`}
                                    onClick={() => goToPage(item)}
                                >
                                    {item}
                                </button>
                            )
                    )}
                    <button
                        type="button"
                        className="page-btn"
                        disabled={page === totalPages}
                        onClick={() => goToPage(page + 1)}
                    >
                        Siguiente
                    </button>
                </nav>
            )}
        </div>
    );
}
