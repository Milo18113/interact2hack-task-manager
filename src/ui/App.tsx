import { RouterProvider } from 'react-router-dom';
import { router } from './routes';

/** Raíz de la UI. Aquí se cableará el contexto de dependencias (spec 00 §1, `app-context.tsx`). */
export function App() {
  return <RouterProvider router={router} />;
}
