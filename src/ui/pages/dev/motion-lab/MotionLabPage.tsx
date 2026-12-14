import { useState } from 'react';
import { useServices } from '../../../../app/servicesContext';
import { Button } from '../../../components';
import { DEFAULT_SETTINGS, LabControls } from './LabControls';
import type { LabSettings } from './LabControls';
import { LabFrame } from './LabFrame';
import './motionLab.css';
import './motionLabAnimations.css';

/** Qué probar y cómo dispararlo, para revisar el laboratorio sin leer el código. */
const SCENES: readonly [string, string][] = [
  ['Esqueletos', 'Al entrar o con «Simular carga». Después las franjas entran subiendo, en orden.'],
  ['Abrir y cerrar tarea', 'Toca una franja: el detalle entra desde la derecha con su esqueleto y luego aparece. «‹ Mis tareas» lo saca hacia la derecha.'],
  ['Línea del paso', 'Marca o desmarca un paso: la línea morada se barre y el tachado se dibuja.'],
  ['«Avance guardado»', '«Guardar cambios»: el aviso aparece con un barrido horizontal y sale solo.'],
  ['Diálogo y destello', 'Marca todo y guarda: se abre el diálogo. Con «Aún no» o Esc, 1 s después «Confirmar ejecución» destella dos veces.'],
  ['Tarea completada', 'Confirma en el diálogo: cascada en los pasos, insignia nueva y aviso.'],
  ['Ayuda de la barra', 'No cambia al marcar pasos. En la vencida dice a qué hora venció.'],
  ['Panel de avisos', 'Toca la Campana: el panel entra por la derecha con esqueletos y luego los avisos suben en orden. Esc o el velo lo cierran.'],
];

/**
 * Laboratorio de movimiento (solo en desarrollo, `/__movimiento`). Bocetos de animación sobre los
 * componentes reales, sin tocar las pantallas oficiales ni el DESIGN.md: todo el CSS nuevo vive en
 * `motionLab*.css` y solo aplica dentro de `.motion-lab`. Curvas del brandboard §10 (Movimiento).
 */
export function MotionLabPage() {
  const { clock, timeZone } = useServices();
  const [now] = useState(() => clock.now());
  const [settings, setSettings] = useState<LabSettings>(DEFAULT_SETTINGS);
  const [run, setRun] = useState(0);
  const slowMotion = Number(settings.speed);

  return (
    <main
      className="motion-lab"
      id="contenido"
      data-motion={settings.motion}
      data-speed={settings.speed}
      data-duration={settings.duration}
      data-reduced={settings.reduced}
      data-frame={settings.frame}
      data-skeleton={settings.skeleton}
    >
      <div className="motion-lab__intro">
        <h1 className="motion-lab__title">Movimiento</h1>
        <p className="motion-lab__lead">
          Bocetos de animación con los componentes reales. Nada de esto está en las pantallas oficiales todavía.
        </p>
      </div>
      <div className="motion-lab__layout">
        <aside className="motion-lab__side">
          <LabControls settings={settings} onChange={setSettings} />
          <Button variant="secondary" onClick={() => setRun((count) => count + 1)}>
            Reiniciar escena
          </Button>
          <dl className="motion-lab__scenes">
            {SCENES.map(([name, how]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{how}</dd>
              </div>
            ))}
          </dl>
        </aside>
        <div className="motion-lab__stage">
          <LabFrame key={run} now={now} timeZone={timeZone} toastPlacement={settings.toast} slowMotion={slowMotion} />
        </div>
      </div>
    </main>
  );
}
