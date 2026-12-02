import { PageHeading } from '../components';
import './PlaceholderPage.css';

interface PlaceholderPageProps {
  title: string;
}

/**
 * Pantalla provisional de la Oleada 1: cada página real la reemplaza (ver README de esta carpeta).
 * Sirve para comprobar rutas, guards, marco y tokens antes de que existan las pantallas.
 */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="placeholder">
      <PageHeading title={title} />
      <p className="placeholder__text">Esta pantalla todavía está en construcción.</p>
    </section>
  );
}
