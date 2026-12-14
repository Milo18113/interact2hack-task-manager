import { describe, expect, it } from 'vitest';
import { createScreenCache } from './screenCache';

describe('Caché de pantallas (spec 12)', () => {
  it('guarda lo último que cargó cada lista y lo olvida con clear()', () => {
    const cache = createScreenCache();
    cache.set('board', [], cache.generation());
    expect(cache.get('board')).toEqual([]);
    cache.clear();
    expect(cache.get('board')).toBeUndefined();
  });

  it('una lectura que salió antes de una escritura no vuelve a guardar datos viejos', () => {
    const cache = createScreenCache();
    const since = cache.generation();
    // Mientras la lectura está en vuelo, alguien archiva o guarda.
    cache.clear();
    cache.set('my-tasks', [], since);
    expect(cache.get('my-tasks')).toBeUndefined();
    // La siguiente lectura sí entra.
    cache.set('my-tasks', [], cache.generation());
    expect(cache.get('my-tasks')).toEqual([]);
  });
});
