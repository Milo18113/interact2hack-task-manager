import { COMMON } from '../../../copy/common';

/**
 * Esqueletos con la forma de un Aviso (DESIGN.md §7.7): borde izquierdo de 6 px, hora, título y
 * dos líneas de texto. El brillo es el mismo barrido de los esqueletos de la lista (L-04).
 */
export function LabNoticeSkeletons({ count = 4 }: { count?: number }) {
  return (
    <div className="lab-panel__list" role="status" aria-label={COMMON.loading}>
      {Array.from({ length: count }, (_, index) => (
        <div className="lab-skeleton lab-skeleton--aviso" key={index} aria-hidden="true">
          <span className="lab-skeleton__bone lab-skeleton__bone--meta-short" />
          <span className="lab-skeleton__bone lab-skeleton__bone--title" />
          <span className="lab-skeleton__bone lab-skeleton__bone--meta" />
          <span className="lab-skeleton__bone lab-skeleton__bone--meta-short" />
        </div>
      ))}
    </div>
  );
}
