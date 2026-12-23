import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="container page state">
            <p className="eyebrow gold">404</p>
            <h1>Este rastro se pierde en el bosque</h1>
            <p className="muted">La página que buscas no existe en el diario.</p>
            <Link className="btn" to="/">Volver al inicio</Link>
        </div>
    );
}
