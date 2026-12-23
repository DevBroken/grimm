export function Loading({ text = 'Cargando…' }) {
    return (
        <div className="state" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <p>{text}</p>
        </div>
    );
}

export function ErrorState({ error, retry }) {
    return (
        <div className="state state-error" role="alert">
            <h1>No se pudo cargar</h1>
            <p>{error?.message || 'Ha ocurrido un error inesperado.'}</p>
            <p>Comprueba que <code>TMDB_API_KEY</code> está configurada en el servidor (ver <code>.env.example</code>).</p>
            {retry && <button type="button" className="btn" onClick={retry}>Reintentar</button>}
        </div>
    );
}
