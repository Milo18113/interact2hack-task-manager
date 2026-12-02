import { Notice } from '../components/Notice/Notice';
import './PublicLayout.css';

/**
 * Pantalla para errores de configuración al arrancar (variables de entorno o adapters que faltan).
 * Es un mensaje para quien desarrolla, no para el staff, y por eso no sale de la spec 01.
 * Se pinta sin Router ni contextos: es lo único que puede mostrarse si los servicios no arrancaron.
 */
export function ConfigErrorScreen({ message }: { message: string }) {
  return (
    <main className="public__main" id="contenido">
      <Notice tone="red" icon="alert" role="alert" title="Falta configurar la herramienta">
        {message}
      </Notice>
    </main>
  );
}
