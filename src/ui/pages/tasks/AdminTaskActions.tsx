import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useScreenCache } from '../../../app/screenCache';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import type { Task } from '../../../domain';
import { Button, ButtonLink, Dialog, flashState } from '../../components';
import { ARCHIVE_TASK, TASK_FORM_FLASH, saveErrorMessage } from '../../copy/taskForm';
import { ReopenTaskAction } from './ReopenTaskAction';
import './AdminTaskActions.css';

interface AdminTaskActionsProps {
  task: Task;
  onReopened: () => void;
}

/**
 * Acciones del administrador en el detalle de una tarea (spec 01 §5.2): «Editar» (secundario) y
 * «Archivar» (peligro) con su diálogo de confirmación (R17). TaskDetailPage (agente E3) la dibuja
 * SOLO cuando el perfil es administrador y le pasa la tarea ya cargada: la firma `{ task }` es el
 * contrato entre E2 y E3.
 */
export function AdminTaskActions({ task, onReopened }: AdminTaskActionsProps) {
  const { tasks } = useServices();
  // Tras escribir, las listas en caché ya no valen (spec 12).
  const screenCache = useScreenCache();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = (): void => {
    // Mientras se guarda no se cierra: evita dejar la acción a medias sin que se vea.
    if (archiving) return;
    // El error se limpia al abrir, no aquí: si no, desaparecería a mitad de la salida animada.
    setConfirming(false);
  };

  const archive = async (): Promise<void> => {
    setArchiving(true);
    setError(null);
    try {
      await tasks.archive(task.id);
      screenCache.clear();
      // R17.1: no se puede deshacer, así que la pantalla vuelve al tablero con la confirmación.
      navigate('/tablero', { state: flashState({ text: TASK_FORM_FLASH.archived(task.title) }) });
    } catch (caught) {
      setError(isAppError(caught) ? saveErrorMessage(caught.code) : ARCHIVE_TASK.error);
      setArchiving(false);
    }
  };

  return (
    <>
      <div className="admin-task-actions">
        <ButtonLink variant="secondary" to={`/tareas/${task.id}/editar`}>
          {ARCHIVE_TASK.edit}
        </ButtonLink>
        {task.confirmation ? (
          <ReopenTaskAction id={task.id} confirmedAt={task.confirmation.at} onReopened={onReopened} />
        ) : null}
        <Button variant="danger" icon="archive" onClick={() => {
            setError(null);
            setConfirming(true);
          }}>
          {ARCHIVE_TASK.archive}
        </Button>
      </div>

      <Dialog
        open={confirming}
        onClose={close}
        title={ARCHIVE_TASK.dialogTitle(task.title)}
        actions={
          <>
            <Button variant="danger" disabled={archiving} onClick={() => void archive()}>
              {ARCHIVE_TASK.archive}
            </Button>
            <Button variant="secondary" onClick={close}>
              {ARCHIVE_TASK.cancel}
            </Button>
          </>
        }
      >
        <p className="admin-task-actions__text">{ARCHIVE_TASK.dialogText}</p>
        {error ? (
          <p className="admin-task-actions__error" role="alert">
            {error}
          </p>
        ) : null}
      </Dialog>
    </>
  );
}
