import { Link } from 'react-router-dom';
import '@styles/WesenCard.css';

export default function WesenCard({ wesen }) {
    return (
        <article className="card wesen-card">
            {wesen.image
                ? <img className="wesen-photo" src={wesen.image} alt={`Forma woged del Wesen ${wesen.name}`} loading="lazy" />
                : <div className="wesen-emblem" aria-hidden="true">{wesen.name.slice(0, 2).toUpperCase()}</div>}
            <div className="card-body">
                <p className="eyebrow">{wesen.category} · {wesen.firstAppearance}</p>
                <h3><Link to={`/wesen/${wesen.slug}`}>{wesen.name}</Link></h3>
                <p className="muted line-clamp">{wesen.description}</p>
            </div>
        </article>
    );
}
