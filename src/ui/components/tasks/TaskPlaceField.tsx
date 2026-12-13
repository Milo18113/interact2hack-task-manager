import { useEffect, useRef, useState } from 'react';
import { useServices } from '../../../app/servicesContext';
import { sortPlaces, type Place } from '../../../domain/place/Place';
import { TASK_FORM } from '../../copy/taskForm';
import { Button } from '../Button/Button';
import { EditPlacesDialog } from './EditPlacesDialog';
import { PlaceCombobox } from './PlaceCombobox';
import './TaskPlaceField.css';

export function TaskPlaceField({ value, error, onChange }: {
  value: string; error?: string; onChange: (name: string) => void;
}) {
  const { places: repository } = useServices();
  const [catalog, setCatalog] = useState<Place[]>([]);
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const places = await repository.list();
        if (active) { setCatalog(places); setStatus('ready'); }
      } catch {
        if (active) setStatus('error');
      }
    })();
    return () => { active = false; };
  }, [repository, attempt]);

  useEffect(() => {
    if (!open) trigger.current?.focus();
  }, [open]);

  async function changeCatalog(change: () => Promise<void>) {
    try {
      await change();
    } catch (error) {
      // Una escritura puede haberse aplicado aunque su respuesta no haya llegado.
      try { setCatalog(await repository.list()); } catch { /* Conserva la última lista disponible. */ }
      throw error;
    }
  }

  return (
    <div className="task-place">
      <PlaceCombobox value={value} error={error} places={catalog} onChange={onChange} />
      <Button className="task-place__edit" variant="secondary" icon="pencil"
        aria-label={TASK_FORM.place.edit} aria-haspopup="dialog"
        onClick={(event) => { trigger.current = event.currentTarget; setOpen(true); }} />
      <EditPlacesDialog open={open} onClose={() => setOpen(false)} places={catalog} status={status}
        onRetry={() => { setStatus('loading'); setAttempt((value) => value + 1); }}
        onAdd={(name) => changeCatalog(async () => {
          const place = await repository.add(name);
          setCatalog((previous) => sortPlaces([...previous.filter((item) => item.id !== place.id), place]));
        })}
        onRemove={(id) => changeCatalog(async () => {
          await repository.remove(id);
          setCatalog((previous) => previous.filter((place) => place.id !== id));
        })} />
    </div>
  );
}
