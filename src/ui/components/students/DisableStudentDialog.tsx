import { useState } from 'react';
import type { UserProfile } from '../../../domain';
import { Button, Dialog, Notice } from '../index';
import { STUDENTS } from '../../copy/students';
import './DisableStudentDialog.css';

interface DisableStudentDialogProps {
  /** El estudiante a dar de baja; con `null` el diálogo está cerrado. */
  student: UserProfile | null;
  /** Cuántas tareas no archivadas tiene (el «n» de R24.2). */
  taskCount: number;
  busy: boolean;
  /** Texto de error ya redactado si la baja falló; el diálogo sigue abierto para reintentar. */
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Diálogo de «Dar de baja» (DESIGN.md §7.14 y §7.6, AC-E1-21): explica las consecuencias antes
 * de actuar. Es una acción que no se puede deshacer en esta versión (R24), así que el botón de
 * peligro nunca es el que recibe el foco inicial por accidente: el navegador enfoca el primer
 * control del `<dialog>`, y «Cancelar» va primero en el orden de tabulación.
 */
export function DisableStudentDialog({ student, taskCount, busy, error, onConfirm, onCancel }: DisableStudentDialogProps) {
  // El diálogo sale animado (spec 12) después de que el dueño ya puso `student` en null: durante
  // esos 280 ms se sigue mostrando el último estudiante, para que el título y el texto no queden
  // vacíos ni en «0 tareas» a mitad de la salida.
  const [shown, setShown] = useState({ student, taskCount });
  if (student !== null && (student !== shown.student || taskCount !== shown.taskCount)) {
    setShown({ student, taskCount });
  }
  const visible = student ?? shown.student;
  const visibleCount = student !== null ? taskCount : shown.taskCount;
  const texts = STUDENTS.disableDialog;
  return (
    <Dialog
      open={student !== null}
      // Esc durante la baja no cancela: la petición ya salió y cerrar daría una falsa sensación de «no pasó nada».
      onClose={() => {
        if (!busy) onCancel();
      }}
      title={visible ? texts.title(visible.name) : ''}
      actions={
        <>
          <Button variant="secondary" disabled={busy} onClick={onCancel}>
            {texts.cancel}
          </Button>
          <Button variant="danger" disabled={busy} onClick={onConfirm}>
            {busy ? texts.confirming : texts.confirm}
          </Button>
        </>
      }
    >
      <p className="disable-dialog__text">{texts.text(visibleCount)}</p>
      {error ? (
        <div className="disable-dialog__error">
          <Notice tone="red" icon="alert" role="alert">
            {error}
          </Notice>
        </div>
      ) : null}
    </Dialog>
  );
}
