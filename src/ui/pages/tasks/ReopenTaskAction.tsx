import { useRef, useState } from 'react';
import { useServices } from '../../../app/servicesContext';
import { isAppError } from '../../../application/errors';
import { Button, Dialog } from '../../components';
import { REOPEN_TASK } from '../../copy/reopenTask';

interface ReopenTaskActionProps {
  id: string;
  confirmedAt: Date;
  onReopened: () => void;
}

export function ReopenTaskAction({ id, confirmedAt, onReopened }: ReopenTaskActionProps) {
  const { tasks } = useServices();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);

  const close = (): void => {
    if (pending.current) return;
    setOpen(false);
    setError(null);
    if (error === REOPEN_TASK.stale) onReopened();
  };

  const reopen = async (): Promise<void> => {
    if (pending.current) return;
    pending.current = true;
    setSaving(true);
    setError(null);
    try {
      await tasks.reopen(id, confirmedAt);
      setOpen(false);
      onReopened();
    } catch (caught) {
      setError(isAppError(caught) && caught.code === 'confirmacion_cambio' ? REOPEN_TASK.stale : REOPEN_TASK.error);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>{REOPEN_TASK.action}</Button>
      <Dialog
        open={open}
        onClose={close}
        preventEscape={saving}
        title={REOPEN_TASK.title}
        actions={(
          <>
            <Button disabled={saving || error === REOPEN_TASK.stale} onClick={() => void reopen()}>
              {REOPEN_TASK.action}
            </Button>
            <Button variant="secondary" disabled={saving} onClick={close}>{REOPEN_TASK.cancel}</Button>
          </>
        )}
      >
        <p className="admin-task-actions__text">{REOPEN_TASK.text}</p>
        {error && <p className="admin-task-actions__error" role="alert">{error}</p>}
      </Dialog>
    </>
  );
}
