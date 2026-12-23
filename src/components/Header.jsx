import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const links = [
    { to: '/', label: 'Inicio', end: true },
    { to: '/episodios', label: 'Episodios' },
    { to: '/wesen', label: 'Bestiario' },
    { to: '/galeria', label: 'Galería' },
    { to: '/elenco', label: 'Elenco' },
];

export default function Header() {
    const [open, setOpen] = useState(false);
    const toggleRef = useRef(null);
    const { pathname } = useLocation();

    // Al navegar el menú móvil se cierra solo.
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // Escape cierra el menú móvil y devuelve el foco al botón.
    useEffect(() => {
        if (!open) return undefined;
        function onKey(ev) {
            if (ev.key === 'Escape') {
                setOpen(false);
                toggleRef.current?.focus();
            }
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <header className="site-header">
            <div className="container header-inner">
                <NavLink to="/" className="brand" aria-label="Grimm El Diario de la Tía Marie, inicio">
                    <img className="brand-mark" src="/favicon.png" alt="" width="42" height="42" aria-hidden="true" />
                    <span>GRIMM<small>El Diario de la Tía Marie</small></span>
                </NavLink>
                <button
                    ref={toggleRef}
                    type="button"
                    className="menu-toggle"
                    aria-expanded={open}
                    aria-controls="menu-principal"
                    aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                    onClick={() => setOpen((value) => !value)}
                >
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                </button>
                <nav id="menu-principal" className={open ? 'open' : ''} aria-label="Navegación principal">
                    <ul className="nav-list">
                        {links.map((l) => (
                            <li key={l.to}>
                                <NavLink to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} onClick={() => setOpen(false)}>
                                    {l.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    );
}
