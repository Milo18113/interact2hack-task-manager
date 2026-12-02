// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import type { UserProfile } from '../../../domain';
import { AssigneePicker } from './AssigneePicker';
import { StepsEditor } from './StepsEditor';
import { createStepDraft } from './stepDraft';
import type { StepDraft } from './stepDraft';

afterEach(cleanup);

function StepsHarness({ initial, locked = false }: { initial: StepDraft[]; locked?: boolean }) {
  const [steps, setSteps] = useState(initial);
  return <StepsEditor steps={steps} onChange={setSteps} locked={locked} />;
}

const stepValues = (): string[] =>
  screen.getAllByRole('textbox').map((input) => (input as HTMLInputElement).value);

describe('StepsEditor (DESIGN.md §7.12)', () => {
  it('con un solo paso «Quitar» queda deshabilitado y explica por qué (AC-E2-03, D-22)', () => {
    render(<StepsHarness initial={[createStepDraft('Contar los kits')]} />);
    const remove = screen.getByRole('button', { name: 'Quitar paso 1' });
    expect(remove.getAttribute('aria-disabled')).toBe('true');
    const reasonId = remove.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(reasonId)?.textContent).toBe('La tarea necesita al menos un paso');

    fireEvent.click(remove);
    expect(stepValues()).toEqual(['Contar los kits']);
  });

  it('agrega un paso y manda el foco a su campo', () => {
    render(<StepsHarness initial={[createStepDraft('Uno')]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Agregar paso' }));
    const second = screen.getByLabelText('Describe el paso 2');
    expect(document.activeElement).toBe(second);
    // Con dos pasos «Quitar» se habilita.
    expect(screen.getByRole('button', { name: 'Quitar paso 1' }).getAttribute('aria-disabled')).toBeNull();
  });

  it('quita un paso, renumera y deja el foco en un campo vecino', () => {
    render(<StepsHarness initial={[createStepDraft('Uno'), createStepDraft('Dos'), createStepDraft('Tres')]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Quitar paso 2' }));
    expect(stepValues()).toEqual(['Uno', 'Tres']);
    expect(screen.getByLabelText('Describe el paso 2')).toBe(document.activeElement);
    expect((document.activeElement as HTMLInputElement).value).toBe('Tres');
  });

  it('reordena con botones, no solo arrastrando, y el foco sigue al botón', () => {
    render(<StepsHarness initial={[createStepDraft('Uno'), createStepDraft('Dos'), createStepDraft('Tres')]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bajar paso 1' }));
    expect(stepValues()).toEqual(['Dos', 'Uno', 'Tres']);
    // «Uno» ahora es el paso 2 y su botón conserva el foco.
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bajar paso 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Subir paso 3' }));
    expect(stepValues()).toEqual(['Dos', 'Tres', 'Uno']);
    // El primero no se puede subir y el último no se puede bajar: esos botones no existen.
    expect(screen.queryByRole('button', { name: 'Subir paso 1' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Bajar paso 3' })).toBeNull();
  });

  it('en una tarea completada los pasos se ven bloqueados con su motivo (AC-E2-15)', () => {
    render(<StepsHarness locked initial={[createStepDraft('Uno'), createStepDraft('Dos')]} />);
    const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
    expect(inputs.every((input) => input.readOnly)).toBe(true);
    expect(screen.queryByRole('button', { name: /Quitar paso/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Agregar paso' })).toBeNull();
    expect(screen.getByText('Los pasos de una tarea completada no se pueden cambiar.')).toBeTruthy();
  });

  it('muestra el error de un paso vacío bajo su campo', () => {
    const steps = [createStepDraft('Uno'), createStepDraft('')];
    render(
      <StepsEditor
        steps={steps}
        onChange={() => undefined}
        stepErrors={{ [steps[1]?.key ?? '']: 'Escribe el paso 2 o quítalo.' }}
      />,
    );
    const input = screen.getByLabelText('Describe el paso 2');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
      'Escribe el paso 2 o quítalo.',
    );
  });
});

const student = (id: string, name: string, overrides: Partial<UserProfile> = {}): UserProfile => ({
  id,
  name,
  email: `${id}@ejemplo.edu`,
  phone: '0990000000',
  role: 'student',
  active: true,
  ...overrides,
});

const PEOPLE: UserProfile[] = [
  student('ana', 'Ana Torres'),
  student('sofia', 'Sofía Ruiz'),
  student('diego', 'Diego Salazar', { active: false }),
  student('daniela', 'Daniela Cruz', { role: 'admin' }),
];

function PickerHarness({ initial = [] }: { initial?: string[] }) {
  const [ids, setIds] = useState(initial);
  return <AssigneePicker students={PEOPLE} selectedIds={ids} onChange={setIds} />;
}

describe('AssigneePicker (DESIGN.md §7.13)', () => {
  it('solo ofrece estudiantes activos: ni administradores ni dados de baja (AC-E2-07, D-23)', () => {
    render(<PickerHarness />);
    expect(screen.getByText('Ana Torres')).toBeTruthy();
    expect(screen.getByText('Sofía Ruiz')).toBeTruthy();
    expect(screen.queryByText('Diego Salazar')).toBeNull();
    expect(screen.queryByText('Daniela Cruz')).toBeNull();
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('la ayuda anticipa que sin responsables la tarea queda No asignada (AC-E2-06)', () => {
    render(<PickerHarness />);
    expect(screen.getByText('Sin responsables, la tarea queda No asignada.')).toBeTruthy();
  });

  it('con algún responsable elegido la ayuda de «No asignada» se oculta', () => {
    render(<PickerHarness />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Ana Torres/ }));
    expect(screen.queryByText('Sin responsables, la tarea queda No asignada.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Quitar a Ana Torres' }));
    expect(screen.getByText('Sin responsables, la tarea queda No asignada.')).toBeTruthy();
  });

  it('elegir muestra un chip y la × lo quita', () => {
    render(<PickerHarness />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Ana Torres/ }));
    expect((screen.getByRole('checkbox', { name: /Ana Torres/ }) as HTMLInputElement).checked).toBe(true);
    const remove = screen.getByRole('button', { name: 'Quitar a Ana Torres' });
    fireEvent.click(remove);
    expect(screen.queryByRole('button', { name: 'Quitar a Ana Torres' })).toBeNull();
    expect((screen.getByRole('checkbox', { name: /Ana Torres/ }) as HTMLInputElement).checked).toBe(false);
  });

  it('busca por nombre sin importar tildes ni mayúsculas', () => {
    render(<PickerHarness />);
    fireEvent.change(screen.getByLabelText('Busca por nombre'), { target: { value: 'SOFIA' } });
    expect(screen.getByText('Sofía Ruiz')).toBeTruthy();
    expect(screen.queryByText('Ana Torres')).toBeNull();
  });

  it('sin coincidencias lo dice con la búsqueda entre comillas', () => {
    render(<PickerHarness />);
    fireEvent.change(screen.getByLabelText('Busca por nombre'), { target: { value: 'zzz' } });
    expect(screen.getByRole('status').textContent).toBe('Ningún estudiante activo coincide con «zzz».');
  });

  it('un elegido que la búsqueda oculta sigue en sus chips', () => {
    render(<PickerHarness initial={['ana']} />);
    fireEvent.change(screen.getByLabelText('Busca por nombre'), { target: { value: 'sofia' } });
    expect(screen.getByRole('button', { name: 'Quitar a Ana Torres' })).toBeTruthy();
  });
});
