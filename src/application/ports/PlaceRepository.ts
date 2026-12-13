import type { Place } from '../../domain/place/Place';

export interface PlaceRepository {
  list(): Promise<Place[]>;
  add(name: string): Promise<Place>;
  remove(id: string): Promise<void>;
}
