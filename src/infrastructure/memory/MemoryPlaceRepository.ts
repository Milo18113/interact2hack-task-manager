import { AppError } from '../../application/errors';
import type { PlaceRepository } from '../../application/ports';
import { INITIAL_PLACE_NAMES, placeNameKey, sortPlaces, type Place } from '../../domain/place/Place';
import { newId, requireRole, requireUser } from './access';
import type { DemoStore } from './store';

const initial = () => INITIAL_PLACE_NAMES.map((name, index) => ({ id: `lugar-${index + 1}`, name }));

export class MemoryPlaceRepository implements PlaceRepository {
  constructor(private readonly store: DemoStore) {}

  async list(): Promise<Place[]> {
    const state = this.store.read();
    requireUser(state);
    return sortPlaces(state.places ?? initial());
  }

  async add(name: string): Promise<Place> {
    return this.store.write((state) => {
      requireRole(state, 'admin');
      const places = state.places ??= initial();
      const trimmed = name.trim();
      if (!trimmed) throw new AppError('desconocido');
      if (places.some((place) => placeNameKey(place.name) === placeNameKey(trimmed))) {
        throw new AppError('lugar_repetido');
      }
      const place = { id: newId('lugar'), name: trimmed };
      places.push(place);
      return place;
    });
  }

  async remove(id: string): Promise<void> {
    this.store.write((state) => {
      requireRole(state, 'admin');
      state.places = (state.places ?? initial()).filter((place) => place.id !== id);
    });
  }
}
