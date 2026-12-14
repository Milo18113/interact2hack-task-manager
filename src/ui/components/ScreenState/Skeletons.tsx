import { COMMON } from '../../copy/common';

/** Forma de lo que va a aparecer (L-09): una Franja, un Aviso o el detalle de una tarea. */
export type SkeletonShape = 'strip' | 'notice' | 'detail';

function Bone({ kind }: { kind: string }) {
  return <span className={`skeleton__bone skeleton__bone--${kind}`} />;
}

/** Franja (DESIGN.md §7.4): insignia, título en dos líneas, lugar, responsables y barra de avance. */
function StripSkeleton() {
  return (
    <div className="skeleton" aria-hidden="true">
      <Bone kind="badge" />
      <Bone kind="title" />
      <Bone kind="title-short" />
      <Bone kind="meta" />
      <Bone kind="meta-short" />
      <Bone kind="bar" />
    </div>
  );
}

/** Aviso (§7.7): borde izquierdo de 6 px, hora, título y dos líneas de texto. */
function NoticeSkeleton() {
  return (
    <div className="skeleton skeleton--notice" aria-hidden="true">
      <Bone kind="meta-short" />
      <Bone kind="title" />
      <Bone kind="meta" />
      <Bone kind="meta-short" />
    </div>
  );
}

/** Detalle (§7.6): regreso, insignia, título, lugar, hora y responsables, y luego los pasos. */
function DetailSkeleton({ steps }: { steps: number }) {
  return (
    <>
      <div className="skeleton skeleton--plain" aria-hidden="true">
        <Bone kind="kicker" />
        <Bone kind="badge" />
        <Bone kind="heading" />
        <Bone kind="heading-short" />
        <Bone kind="meta" />
        <Bone kind="meta-short" />
        <Bone kind="meta" />
      </div>
      <span className="skeleton__gap" aria-hidden="true">
        <Bone kind="kicker" />
      </span>
      {Array.from({ length: steps }, (_, index) => (
        <div className="skeleton skeleton--step" key={index} aria-hidden="true">
          <Bone kind="numeral" />
          <Bone kind="meta" />
          <Bone kind="box" />
        </div>
      ))}
    </>
  );
}

interface SkeletonsProps {
  shape: SkeletonShape;
  /** Cuántas franjas o avisos; en el detalle, cuántos pasos. */
  count: number;
}

/**
 * Estado «Cargando» (DESIGN.md §7.15): huesos con la forma de lo que va a llegar, para que la
 * pantalla no salte, y un barrido que los cruza en ola (L-04). El nombre accesible es «Cargando».
 */
export function Skeletons({ shape, count }: SkeletonsProps) {
  return (
    <div className={`screen-state__skeletons screen-state__skeletons--${shape}`} role="status" aria-label={COMMON.loading}>
      {shape === 'detail' ? (
        <DetailSkeleton steps={count} />
      ) : (
        Array.from({ length: count }, (_, index) =>
          shape === 'notice' ? <NoticeSkeleton key={index} /> : <StripSkeleton key={index} />,
        )
      )}
    </div>
  );
}
