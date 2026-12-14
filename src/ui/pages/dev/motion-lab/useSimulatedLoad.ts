import { useEffect, useState } from 'react';

/**
 * Carga simulada: `true` desde que el componente se monta hasta que pasan `ms`. El laboratorio no
 * consulta datos; esto deja ver los esqueletos y la entrada del contenido como si viniera de la red.
 */
export function useSimulatedLoad(ms: number): boolean {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), ms);
    return () => window.clearTimeout(timer);
  }, [ms]);
  return loading;
}
