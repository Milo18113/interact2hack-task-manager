// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { historyDirection, useHistoryDirection } from './useHistoryDirection';

function Probe() {
  useHistoryDirection();
  return null;
}

function popTo(idx: number): void {
  act(() => {
    window.dispatchEvent(new PopStateEvent('popstate', { state: { usr: null, key: 'k', idx } }));
  });
}

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.transicion;
});

describe('Sentido de la transición con el historial (spec 12, L-02)', () => {
  it('compara los índices del historial', () => {
    expect(historyDirection(3, 2)).toBe('atras');
    expect(historyDirection(2, 3)).toBe('adelante');
    expect(historyDirection(2, 2)).toBeNull();
    expect(historyDirection(null, 2)).toBeNull();
  });

  it('el botón atrás del navegador marca «atras» aunque el último clic dejó «adelante»', () => {
    window.history.replaceState({ usr: null, key: 'k', idx: 3 }, '');
    document.documentElement.dataset.transicion = 'adelante';
    render(
      <MemoryRouter>
        <Probe />
      </MemoryRouter>,
    );
    popTo(2);
    expect(document.documentElement.dataset.transicion).toBe('atras');
  });

  it('el botón adelante del navegador marca «adelante»', () => {
    window.history.replaceState({ usr: null, key: 'k', idx: 1 }, '');
    render(
      <MemoryRouter>
        <Probe />
      </MemoryRouter>,
    );
    popTo(2);
    expect(document.documentElement.dataset.transicion).toBe('adelante');
  });
});
