import { COMMON } from '../../../copy/common';

/**
 * Esqueletos con la forma de una Franja (insignia, título en dos líneas, meta, barra y hora), no
 * un bloque liso: así la lista no «salta» al llegar los datos y se lee qué está por aparecer.
 * El brillo animado lo pone el CSS del laboratorio (variante A barrido, B pulso).
 */
function LabSkeletonStrip() {
  return (
    <div className="lab-skeleton" aria-hidden="true">
      <span className="lab-skeleton__bone lab-skeleton__bone--badge" />
      <span className="lab-skeleton__bone lab-skeleton__bone--title" />
      <span className="lab-skeleton__bone lab-skeleton__bone--title-short" />
      <span className="lab-skeleton__bone lab-skeleton__bone--meta" />
      <span className="lab-skeleton__bone lab-skeleton__bone--meta-short" />
      <span className="lab-skeleton__bone lab-skeleton__bone--bar" />
    </div>
  );
}

export function LabSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="lab-skeletons" role="status" aria-label={COMMON.loading}>
      <span className="lab-skeleton__bone lab-skeleton__bone--kicker" aria-hidden="true" />
      {Array.from({ length: count }, (_, index) => (
        <LabSkeletonStrip key={index} />
      ))}
    </div>
  );
}
