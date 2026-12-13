import { useEffect, useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { placeNameKey, type Place } from '../../../domain/place/Place';
import { TASK_FORM } from '../../copy/taskForm';
import { Field } from '../Field/Field';

interface PlaceComboboxProps {
  value: string;
  places: readonly Place[];
  error?: string;
  onChange: (name: string) => void;
}

export function PlaceCombobox({ value, places, error, onChange }: PlaceComboboxProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const options = places.filter((place) => placeNameKey(place.name).includes(placeNameKey(query)));
  const option = options[active];
  const optionId = open && option ? `${listId}-${option.id}` : undefined;
  useEffect(() => {
    if (optionId) document.getElementById(optionId)?.scrollIntoView?.({ block: 'nearest' });
  }, [optionId]);
  const choose = (place: Place) => {
    onChange(place.name);
    setOpen(false);
    setActive(-1);
  };

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (options.length > 0) {
        const next = key === 'ArrowDown' ? active + 1 : active < 0 ? options.length - 1 : active - 1;
        setActive((next + options.length) % options.length);
      }
    } else if (key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    } else if (key === 'Enter' && open && option) {
      event.preventDefault();
      choose(option);
    }
  }

  return (
    <div className="place-combobox">
      <Field label={TASK_FORM.place.label} help={TASK_FORM.place.help} value={value} error={error}
        role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-activedescendant={optionId} autoComplete="off"
        onFocus={() => { setQuery(''); setOpen(true); }}
        onClick={() => { if (!open) { setQuery(''); setOpen(true); } }}
        onBlur={() => { setOpen(false); setActive(-1); }} onKeyDown={handleKey}
        onChange={(event) => {
          onChange(event.target.value);
          setQuery(event.target.value);
          setActive(-1);
          setOpen(true);
        }} />
      {open ? (
        <div className="place-combobox__popup">
          <ul role="listbox" id={listId} aria-label={TASK_FORM.place.options}>
            {options.map((place, index) => (
              <li key={place.id} role="option" id={`${listId}-${place.id}`} aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()} onClick={() => choose(place)}>{place.name}</li>
            ))}
          </ul>
          {options.length === 0 && query.trim() ? <p role="status">{TASK_FORM.place.custom}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
