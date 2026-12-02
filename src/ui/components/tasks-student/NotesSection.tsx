import { TASK_DETAIL } from '../../copy/execution';
import { FieldTextarea } from '../Field/FieldTextarea';

interface NotesSectionProps {
  value: string;
  onChange: (value: string) => void;
  /** Administrador, tarea completada o archivada: las observaciones se leen como texto (spec 01 §5.2). */
  readOnly: boolean;
  saving: boolean;
}

/**
 * Observaciones (R13): un solo campo por tarea, compartido y opcional. Quien no puede editar las lee
 * como texto, con «Sin observaciones.» si están vacías.
 */
export function NotesSection({ value, onChange, readOnly, saving }: NotesSectionProps) {
  if (readOnly) {
    return (
      <section className="detail-section">
        <h2 className="detail-section__title">{TASK_DETAIL.notes.label}</h2>
        <p className="detail-notes">{value.trim() === '' ? TASK_DETAIL.notes.empty : value}</p>
      </section>
    );
  }
  return (
    <section className="detail-section">
      <FieldTextarea
        label={TASK_DETAIL.notes.label}
        optional
        help={TASK_DETAIL.notes.help}
        placeholder={TASK_DETAIL.notes.placeholder}
        readOnly={saving}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </section>
  );
}
