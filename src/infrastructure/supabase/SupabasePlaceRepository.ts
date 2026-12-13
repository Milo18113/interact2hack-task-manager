import type { SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../../application/errors';
import type { PlaceRepository } from '../../application/ports';
import { sortPlaces } from '../../domain/place/Place';
import { pagedRows } from './pagedRows';
import { postgrestError } from './postgrestError';

interface PlaceRow { id: string; nombre: string }

export function createSupabasePlaceRepository(client: SupabaseClient): PlaceRepository {
  return {
    async list() {
      const rows = await pagedRows<PlaceRow>((after, limit) => {
        let query = client.from('lugares').select('id,nombre');
        if (after) query = query.gt('id', after);
        return query.order('id').limit(limit).returns<PlaceRow[]>();
      });
      return sortPlaces(rows.map((row) => ({ id: row.id, name: row.nombre })));
    },
    async add(name) {
      const { data, error, status } = await client.rpc('agregar_lugar', { nombre: name });
      if (error) throw postgrestError(error, status);
      const row: PlaceRow | null = data;
      if (!row) throw new AppError('desconocido');
      return { id: row.id, name: row.nombre };
    },
    async remove(id) {
      const { error, status } = await client.rpc('quitar_lugar', { id });
      if (error) throw postgrestError(error, status);
    },
  };
}
