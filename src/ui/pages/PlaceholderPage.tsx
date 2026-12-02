import './PlaceholderPage.css';

interface PlaceholderPageProps {
  title: string;
}

/**
 * Pantalla provisional mientras se construye la UI (plan §2.6). Sirve para comprobar que el
 * router, los tokens y las fuentes autoalojadas cargan bien.
 */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <main className="placeholder">
      <p className="placeholder__kicker">Staff · Interact2Hack</p>
      <h1 className="placeholder__title">{title}</h1>
      <p className="placeholder__text">Esta pantalla todavía está en construcción.</p>
    </main>
  );
}
