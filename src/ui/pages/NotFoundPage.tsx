import { ButtonLink, PageHeading } from '../components';
import { COMMON } from '../copy/common';

/**
 * «No encontrada» (spec 01 §2). Sin marco propio: la ruta comodín la envuelve, y el detalle de
 * una tarea ajena o archivada la usa dentro del marco de la sesión (AC-E2-17, AC-E3-01).
 */
export function NotFoundPage() {
  return (
    <section>
      <PageHeading title={COMMON.notFound.title} />
      <p>{COMMON.notFound.text}</p>
      <ButtonLink to="/">{COMMON.notFound.backHome}</ButtonLink>
    </section>
  );
}
