import { useId, useState } from 'react';
import '@styles/ExpandableText.css';

// Texto largo recortado a 3 líneas visuales, con botón para desplegarlo completo.
export default function ExpandableText({ text, className = '' }) {
    const [expanded, setExpanded] = useState(false);
    const textId = useId();

    return (
        <>
            <p id={textId} className={`${className} ${expanded ? '' : 'expandable-clamped'}`}>{text}</p>
            <button
                type="button"
                className="expand-toggle"
                aria-expanded={expanded}
                aria-controls={textId}
                onClick={() => setExpanded((value) => !value)}
            >
                {expanded ? 'Leer menos' : 'Leer más...'}
            </button>
        </>
    );
}
