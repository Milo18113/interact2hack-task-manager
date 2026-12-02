import { useAuth } from '../../app/authContext';
import { AuthLoading } from '../../app/guards/AuthLoading';
import { AppShell } from '../layout/AppShell';
import { PublicLayout } from '../layout/PublicLayout';
import { NotFoundPage } from './NotFoundPage';

/** Ruta comodín `*`: con sesión se ve dentro del marco; sin sesión, en el marco público. */
export function NotFoundRoute() {
  const { status } = useAuth();
  if (status === 'loading') return <AuthLoading />;
  if (status === 'signedIn') {
    return (
      <AppShell>
        <NotFoundPage />
      </AppShell>
    );
  }
  return (
    <PublicLayout>
      <NotFoundPage />
    </PublicLayout>
  );
}
