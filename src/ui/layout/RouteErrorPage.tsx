import { useEffect } from 'react';
import { useRouteError } from 'react-router-dom';
import { genericErrorMessage } from '../copy/common';
import { ScreenState } from '../components';
import { PublicLayout } from './PublicLayout';

/** Pantalla de último recurso cuando una ruta lanza un error: mensaje genérico y «Reintentar». */
export function RouteErrorPage() {
  const error = useRouteError();
  useEffect(() => {
    // El detalle va a la consola para quien desarrolla; la persona ve solo el mensaje genérico.
    console.error(error);
  }, [error]);
  return (
    <PublicLayout>
      <ScreenState kind="error" message={genericErrorMessage('desconocido')} onRetry={() => window.location.reload()} />
    </PublicLayout>
  );
}
