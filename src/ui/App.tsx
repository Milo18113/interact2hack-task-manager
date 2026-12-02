import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../app/AuthProvider';
import { ServicesProvider } from '../app/ServicesProvider';
import { router } from './routes';

/** Raíz de la UI: servicios (ports) → sesión → rutas. Orden obligatorio: cada capa usa la anterior. */
export function App() {
  return (
    <ServicesProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ServicesProvider>
  );
}
