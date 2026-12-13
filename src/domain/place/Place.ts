export interface Place {
  id: string;
  name: string;
}

export const INITIAL_PLACE_NAMES = [
  'Salón Azul', 'Patio interno Da Vinci', 'Casa Blanca', 'Teatro Shakespeare', 'Teatro Calderón',
] as const;

export function placeNameKey(name: string): string {
  return name.trim().toLocaleLowerCase('es');
}

export function sortPlaces(places: readonly Place[]): Place[] {
  return [...places].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}
