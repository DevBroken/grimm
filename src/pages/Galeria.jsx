import { useEffect, useMemo, useRef, useState } from 'react';
import { getGallery } from '@services/api.js';
import { useTmdb } from '@hooks/useTmdb.js';
import { tmdbImage } from '@lib/utils.js';
import { ErrorState, Loading } from '@components/States.jsx';
import '@styles/Galeria.css';

const PAGE_ITEMS = 60;

const KIND_LABELS = {
    backdrop: 'Fondo',
    poster: 'Póster',
    logo: 'Logo',
    still: 'Imagen de episodio',
};
const LANG_LABELS = {
    es: 'Español',
    en: 'Inglés',
    pt: 'Portugués',
    fr: 'Francés',
    de: 'Alemán',
    it: 'Italiano',
};

function langLabel(lang) {
    return lang ? (LANG_LABELS[lang] || lang) : 'Sin idioma';
}

export default function Galeria() {
    const { data, loading, error, retry } = useTmdb(getGallery, []);
    const [kind, setKind] = useState('todas');
    const [lang, setLang] = useState('todos');
    const [season, setSeason] = useState('todas');
    const [visibleCount, setVisibleCount] = useState(PAGE_ITEMS);
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const closeButtonRef = useRef(null);

    const languages = useMemo(() => {
        if (!data) return [];
        return [...new Set(data.map((image) => image.lang))].sort((a, b) => {
            if (a === null) return 1;
            if (b === null) return -1;
            return a.localeCompare(b);
        });
    }, [data]);

    const filtered = useMemo(() => {
        if (!data) return [];
        return data.filter((image) => {
            if (kind !== 'todas' && image.kind !== kind) return false;
            if (lang !== 'todos') {
                if (lang === 'sin-idioma' ? image.lang !== null : image.lang !== lang) return false;
            }
            if (season === 'serie') return image.season === null;
            if (season !== 'todas') return image.season === Number(season);
            return true;
        });
    }, [data, kind, lang, season]);

    const hasFilters = kind !== 'todas' || lang !== 'todos' || season !== 'todas';
    const visible = filtered.slice(0, visibleCount);

    function applyKind(value) {
        setKind(value);
        setVisibleCount(PAGE_ITEMS);
    }
    function applyLang(value) {
        setLang(value);
        setVisibleCount(PAGE_ITEMS);
    }
    function applySeason(value) {
        setSeason(value);
        setVisibleCount(PAGE_ITEMS);
    }
    function clearFilters() {
        setKind('todas');
        setLang('todos');
        setSeason('todas');
        setVisibleCount(PAGE_ITEMS);
    }

    // Lightbox: teclado, foco al botón de cierre y bloqueo del scroll del fondo.
    useEffect(() => {
        if (lightboxIndex === null) return undefined;
        closeButtonRef.current?.focus();
        document.body.style.overflow = 'hidden';

        function onKey(ev) {
            if (ev.key === 'Escape') setLightboxIndex(null);
            if (ev.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % filtered.length);
            if (ev.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length);
        }
        document.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            document.removeEventListener('keydown', onKey);
        };
    }, [lightboxIndex, filtered.length]);

    if (loading) return <Loading text="Revelando las fotos del diario…" />;
    if (error) return <ErrorState error={error} retry={retry} />;

    const current = lightboxIndex !== null ? filtered[lightboxIndex] : null;

    return (
        <div className="container page">
            <h1 className="page-title">Galería</h1>
            <p className="lead">Todas las imágenes de Grimm en TMDB: fondos, pósters, logos, pósters de temporada y una imagen por episodio.</p>

            <form className="gallery-filters" onSubmit={(ev) => ev.preventDefault()}>
                <label>
                    <span>Tipo</span>
                    <select value={kind} onChange={(ev) => applyKind(ev.target.value)} aria-label="Filtrar por tipo de imagen">
                        <option value="todas">Todas</option>
                        <option value="backdrop">Fondos</option>
                        <option value="poster">Pósters</option>
                        <option value="logo">Logos</option>
                        <option value="still">Imágenes de episodios</option>
                    </select>
                </label>
                <label>
                    <span>Idioma</span>
                    <select value={lang} onChange={(ev) => applyLang(ev.target.value)} aria-label="Filtrar por idioma de la imagen">
                        <option value="todos">Todos los idiomas</option>
                        {languages.map((value) => (
                            <option key={value ?? 'sin-idioma'} value={value ?? 'sin-idioma'}>
                                {langLabel(value)}
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    <span>Temporada</span>
                    <select value={season} onChange={(ev) => applySeason(ev.target.value)} aria-label="Filtrar por temporada">
                        <option value="todas">Todas</option>
                        <option value="serie">Solo serie</option>
                        {[1, 2, 3, 4, 5, 6].map((s) => (
                            <option key={s} value={s}>Temporada {s}</option>
                        ))}
                    </select>
                </label>
            </form>

            <p className="muted" role="status">
                {filtered.length} de {data.length} imágenes{hasFilters ? ' coinciden con los filtros' : ''}
                {filtered.length > visible.length && ` · mostrando ${visible.length}`}
            </p>

            {filtered.length === 0 ? (
                <div className="state">
                    <p>Ninguna imagen coincide con esos filtros.</p>
                    <button type="button" className="btn btn-ghost" onClick={clearFilters}>
                        Limpiar filtros
                    </button>
                </div>
            ) : (
                <>
                    <div className="gallery-grid">
                        {visible.map((image, index) => {
                            const caption = `${KIND_LABELS[image.kind]}: ${image.origin}`;
                            return (
                                <figure key={image.path} className="gallery-item">
                                    <button type="button" className="gallery-open" onClick={() => setLightboxIndex(index)} aria-label={`Ampliar ${caption}`}>
                                        <img src={tmdbImage(image.path, 'w500')} alt={caption} loading="lazy" />
                                        <span className="gallery-caption">
                                            <span>{caption}</span>
                                            <span className="muted">
                                                {langLabel(image.lang)}
                                                {image.width ? ` · ${image.width}×${image.height}` : ''}
                                            </span>
                                        </span>
                                    </button>
                                </figure>
                            );
                        })}
                    </div>

                    {visibleCount < filtered.length && (
                        <div className="gallery-more">
                            <button type="button" className="btn btn-ghost" onClick={() => setVisibleCount((count) => count + PAGE_ITEMS)}>
                                Mostrar más imágenes
                            </button>
                        </div>
                    )}
                </>
            )}

            {current && (
                <div
                    className="lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Imagen ampliada"
                    onClick={(ev) => {
                        if (ev.target === ev.currentTarget) setLightboxIndex(null);
                    }}
                >
                    <button ref={closeButtonRef} type="button" className="lightbox-btn lightbox-close" onClick={() => setLightboxIndex(null)} aria-label="Cerrar">
                        ×
                    </button>
                    <button
                        type="button"
                        className="lightbox-btn lightbox-prev"
                        onClick={() => setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length)}
                        aria-label="Imagen anterior"
                    >
                        ‹
                    </button>
                    <figure className="lightbox-figure">
                        <img src={tmdbImage(current.path, 'original')} alt={`${KIND_LABELS[current.kind]}: ${current.origin}`} />
                        <figcaption>
                            {KIND_LABELS[current.kind]} · {current.origin} · {langLabel(current.lang)}
                            {current.width ? ` · ${current.width}×${current.height}` : ''}
                            {' · '}{lightboxIndex + 1} de {filtered.length}
                        </figcaption>
                    </figure>
                    <button
                        type="button"
                        className="lightbox-btn lightbox-next"
                        onClick={() => setLightboxIndex((i) => (i + 1) % filtered.length)}
                        aria-label="Imagen siguiente"
                    >
                        ›
                    </button>
                </div>
            )}
        </div>
    );
}
