export interface LabSettings {
  motion: 'on' | 'off';
  /** Multiplicador de las duraciones: 4 = cámara lenta para revisar el detalle. */
  speed: '1' | '4';
  /** `app`: duraciones cortas para una herramienta de trabajo. `marca`: las del brandboard (0,8–0,9 s). */
  duration: 'app' | 'marca';
  reduced: 'no' | 'si';
  frame: 'phone' | 'wide';
  skeleton: 'barrido' | 'pulso';
  toast: 'flotante' | 'arriba';
}

export const DEFAULT_SETTINGS: LabSettings = {
  motion: 'on',
  speed: '1',
  duration: 'app',
  reduced: 'no',
  frame: 'phone',
  skeleton: 'barrido',
  toast: 'flotante',
};

type Option<K extends keyof LabSettings> = { value: LabSettings[K]; label: string };

const GROUPS: { [K in keyof LabSettings]: { legend: string; options: Option<K>[] } } = {
  motion: { legend: 'Animación', options: [{ value: 'on', label: 'Sí' }, { value: 'off', label: 'No' }] },
  speed: { legend: 'Velocidad', options: [{ value: '1', label: '1×' }, { value: '4', label: '0,25×' }] },
  duration: { legend: 'Duración', options: [{ value: 'app', label: 'App' }, { value: 'marca', label: 'Marca' }] },
  reduced: { legend: 'Reducir movimiento', options: [{ value: 'no', label: 'No' }, { value: 'si', label: 'Simular' }] },
  frame: { legend: 'Marco', options: [{ value: 'phone', label: '390 px' }, { value: 'wide', label: 'Ancho' }] },
  skeleton: { legend: 'Esqueletos', options: [{ value: 'barrido', label: 'A · Barrido' }, { value: 'pulso', label: 'B · Pulso' }] },
  toast: { legend: '«Avance guardado»', options: [{ value: 'flotante', label: 'A · Sobre la barra' }, { value: 'arriba', label: 'B · Arriba' }] },
};

interface LabControlsProps {
  settings: LabSettings;
  onChange: (settings: LabSettings) => void;
}

/** Controles del laboratorio: cada grupo es un juego de radios para comparar variantes al vuelo. */
export function LabControls({ settings, onChange }: LabControlsProps) {
  const keys = Object.keys(GROUPS) as (keyof LabSettings)[];
  return (
    <div className="lab-controls">
      {keys.map((key) => (
        <fieldset className="lab-controls__group" key={key}>
          <legend className="lab-controls__legend">{GROUPS[key].legend}</legend>
          <div className="lab-controls__options">
            {GROUPS[key].options.map((option) => (
              <label className="lab-controls__option" key={option.value}>
                <input
                  type="radio"
                  name={`lab-${key}`}
                  value={option.value}
                  checked={settings[key] === option.value}
                  onChange={() => onChange({ ...settings, [key]: option.value })}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
