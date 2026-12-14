import { COMMON } from '../../../copy/common';

/**
 * Esqueleto con la forma del detalle de tarea: enlace de regreso, insignia, título en dos líneas,
 * lugar, hora y responsables, y los pasos del checklist. La app real hoy muestra dos bloques con
 * forma de Franja (`ScreenState kind="loading" count={2}`), que no se parecen a lo que va a aparecer.
 */
export function LabDetailSkeleton({ steps = 4 }: { steps?: number }) {
  return (
    <div className="lab-detail-skeleton" role="status" aria-label={COMMON.loading}>
      <div className="lab-skeleton lab-skeleton--plano" aria-hidden="true">
        <span className="lab-skeleton__bone lab-skeleton__bone--kicker" />
        <span className="lab-skeleton__bone lab-skeleton__bone--badge" />
        <span className="lab-skeleton__bone lab-skeleton__bone--heading" />
        <span className="lab-skeleton__bone lab-skeleton__bone--heading-short" />
        <span className="lab-skeleton__bone lab-skeleton__bone--meta" />
        <span className="lab-skeleton__bone lab-skeleton__bone--meta-short" />
        <span className="lab-skeleton__bone lab-skeleton__bone--meta" />
      </div>
      <span className="lab-skeleton__bone lab-skeleton__bone--kicker" aria-hidden="true" />
      {Array.from({ length: steps }, (_, index) => (
        <div className="lab-skeleton lab-skeleton--paso" key={index} aria-hidden="true">
          <span className="lab-skeleton__bone lab-skeleton__bone--numeral" />
          <span className="lab-skeleton__bone lab-skeleton__bone--meta" />
          <span className="lab-skeleton__bone lab-skeleton__bone--casilla" />
        </div>
      ))}
    </div>
  );
}
