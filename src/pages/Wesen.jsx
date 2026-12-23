import { useMemo, useState } from 'react';
import wesen from '@data/wesen.json';
import WesenCard from '@components/WesenCard.jsx';
import '@styles/Wesen.css';

export default function Wesen() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('Todas');

    const categories = useMemo(() => ['Todas', ...new Set(wesen.map((w) => w.category))], []);
    const filtered = wesen.filter((w) => {
        const matchesCat = category === 'Todas' || w.category === category;
        const q = query.trim().toLowerCase();
        const matchesText = !q || [w.name, w.category, w.description, w.etymology].join(' ').toLowerCase().includes(q);
        return matchesCat && matchesText;
    });

    return (
        <div className="container page">
            <h1 className="page-title">El Bestiario</h1>
            <p className="lead">Notas del diario de Marie Kessler: criaturas que solo un Grimm puede ver tal como son.</p>

            <form className="filters" role="search" onSubmit={(ev) => ev.preventDefault()}>
                <label>
                    <span>Buscar Wesen</span>
                    <input
                        type="search"
                        value={query}
                        onChange={(ev) => setQuery(ev.target.value)}
                        placeholder="Blutbad, zorro, Alemania…"
                        aria-describedby="wesen-count"
                    />
                </label>
                <label>
                    <span>Categoría</span>
                    <select value={category} onChange={(ev) => setCategory(ev.target.value)} aria-label="Filtrar por categoría">
                        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                </label>
            </form>
            <p id="wesen-count" className="muted" role="status">
                {filtered.length} de {wesen.length} criaturas
            </p>

            {filtered.length === 0 ? (
                <p className="state">Ninguna criatura coincide. Prueba otro término o categoría.</p>
            ) : (
                <div className="grid cards-3">
                    {filtered.map((w) => <WesenCard key={w.slug} wesen={w} />)}
                </div>
            )}
        </div>
    );
}
