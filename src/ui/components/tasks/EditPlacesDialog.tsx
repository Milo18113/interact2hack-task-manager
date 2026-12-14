import { useEffect, useRef, useState } from 'react';
import { isAppError } from '../../../application/errors';
import { TASK_FORM } from '../../copy/taskForm';
import { genericErrorMessage } from '../../copy/common';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { Field } from '../Field/Field';
import { ScreenState } from '../ScreenState/ScreenState';
import type { Place } from '../../../domain/place/Place';

interface EditPlacesDialogProps {
  open: boolean;
  onClose: () => void;
  onClosed: () => void;
  places: readonly Place[];
  status: 'loading' | 'error' | 'ready';
  onRetry: () => void;
  onAdd: (name: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}

export function EditPlacesDialog({ open, onClose, onClosed, places, status, onRetry, onAdd, onRemove }: EditPlacesDialogProps) {
  const copy = TASK_FORM.place;
  const [name, setName] = useState('');
  const [inputError, setInputError] = useState<string>();
  const [failure, setFailure] = useState<string>();
  const [busy, setBusy] = useState(false);
  const addField = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) addField.current?.querySelector('input')?.focus({ preventScroll: true });
    const dialog = addField.current?.closest('dialog');
    const viewport = window.visualViewport;
    if (!open || !dialog || !viewport) return;
    const fit = () => dialog.style.setProperty('--places-viewport-height', `${viewport.height}px`);
    fit();
    viewport.addEventListener('resize', fit);
    return () => {
      viewport.removeEventListener('resize', fit);
      dialog.style.removeProperty('--places-viewport-height');
    };
  }, [open]);

  async function save(change: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setFailure(undefined);
    try {
      await change();
    } catch (error) {
      if (isAppError(error) && error.code === 'lugar_repetido') setInputError(copy.duplicate);
      else setFailure(genericErrorMessage(isAppError(error) ? error.code : 'desconocido'));
    } finally {
      setBusy(false);
    }
  }

  const add = () => {
    if (busy || status !== 'ready') return;
    setInputError(undefined);
    if (!name.trim()) { setInputError(copy.requiredName); return; }
    void save(async () => { await onAdd(name.trim()); setName(''); });
  };

  return (
    <Dialog open={open} onClose={onClose} onClosed={onClosed} title={copy.edit} className="edit-places" dismissOnBackdrop preventEscape={busy}
      actions={<Button variant="secondary" onClick={onClose} disabled={busy}>{copy.close}</Button>}>
      <div className="edit-places__add" ref={addField}>
        <Field label={copy.newName} value={name} autoComplete="off" readOnly={busy} error={inputError}
          onChange={(event) => { setName(event.target.value); setInputError(undefined); }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); add(); }
          }} />
        <Button variant="secondary" onClick={add} disabled={busy || status !== 'ready'}>{copy.add}</Button>
      </div>
      {status === 'loading' ? <ScreenState kind="loading" count={1} /> : null}
      {status === 'error' ? <ScreenState kind="error" message={genericErrorMessage('desconocido')} onRetry={onRetry} /> : null}
      {status === 'ready' ? (
        <ul className="edit-places__list" aria-label={copy.options}>
          {places.map((place) => (
            <li key={place.id}>
              <span>{place.name}</span>
              <Button variant="danger" aria-label={copy.removeName(place.name)} disabled={busy}
                onClick={() => void save(async () => {
                  await onRemove(place.id);
                  // El botón de la fila desaparece. La entrada ofrece un destino estable.
                  const input = addField.current?.querySelector('input');
                  if (input?.closest('dialog')?.open) input.focus();
                })}>{copy.remove}</Button>
            </li>
          ))}
        </ul>
      ) : null}
      {failure ? <ScreenState kind="error" message={failure} /> : null}
    </Dialog>
  );
}
