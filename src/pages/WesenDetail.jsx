import { Link, useParams } from 'react-router-dom';
import wesen from '@data/wesen.json';
import '@styles/WesenDetail.css';

export default function WesenDetail() {
    const { slug } = useParams();
    const w = wesen.find((x) => x.slug === slug);

    if (!w) {
        return (
            <div className="container page state" role="alert">
                <h1>Criatura no encontrada</h1>
                <p>El diario no tiene ninguna entrada llamada «{slug}».</p>
                <Link className="btn" to="/wesen">Volver al Bestiario</Link>
            </div>
        );
    }

    return (
        <div className="container page">
            <p className="eyebrow"><Link to="/wesen">← El Bestiario</Link></p>
            <div className="detail-grid">
                <div>
                    {w.image
                        ? <img className="detail-img" src={w.image} alt={`Retrato del Wesen ${w.name}`} loading="lazy" />
                        : <div className="wesen-emblem big" aria-hidden="true">{w.name.slice(0, 2).toUpperCase()}</div>}
                </div>
                <div>
                    <p className="eyebrow gold">{w.category}</p>
                    <h1 className="page-title">{w.name}</h1>
                    <dl className="facts">
                        <div><dt>Origen etimológico</dt><dd>{w.etymology}</dd></div>
                        {w.pronunciation && <div><dt>Pronunciación</dt><dd>{w.pronunciation}</dd></div>}
                        <div><dt>Primera aparición</dt><dd>{w.firstAppearance}</dd></div>
                        <div><dt>Categoría</dt><dd>{w.category}</dd></div>
                    </dl>
                    <h2>Descripción</h2>
                    <p>{w.description}</p>
                    <aside className="grimm-note">
                        <h2>Notas del Grimm</h2>
                        <p>{w.grimmNotes}</p>
                    </aside>
                    {w.sourceUrl && (
                        <p className="muted">
                            Imagen e información adicional:{' '}
                            <a href={w.sourceUrl} target="_blank" rel="noreferrer">ficha completa en Grimm Wiki (Fandom)</a>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
