import { useEffect, useState } from 'react';

// Hook único de carga: devuelve { data, loading, error, retry }.
export function useTmdb(loader, deps = []) {
    const [state, setState] = useState({ data: null, loading: true, error: null });
    const [tick, setTick] = useState(0);

    useEffect(() => {
        let ignore = false;

        async function load() {
            // El efecto nunca devuelve una Promise: la asincronía vive dentro.
            try {
                const data = await loader();
                if (!ignore) setState({ data, loading: false, error: null });
            } catch (error) {
                if (!ignore) setState({ data: null, loading: false, error });
            }
        }

        setState({ data: null, loading: true, error: null });
        load();

        return () => {
            ignore = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, tick]);

    return { ...state, retry: () => setTick((t) => t + 1) };
}
