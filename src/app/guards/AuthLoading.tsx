import { ScreenState } from '../../ui/components';
import { PublicLayout } from '../../ui/layout/PublicLayout';

/** Mientras se averigua si hay sesión (se pide el perfil al port): esqueletos con nombre «Cargando». */
export function AuthLoading() {
  return (
    <PublicLayout>
      <ScreenState kind="loading" count={2} />
    </PublicLayout>
  );
}
