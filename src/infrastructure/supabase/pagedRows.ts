import type { PostgrestError } from '@supabase/supabase-js';
import { postgrestError } from './postgrestError';

export async function pagedRows<Row extends { id: string }>(read: (after: string | undefined, limit: number) => PromiseLike<
  { data: Row[]; error: null; status: number } | { data: null; error: PostgrestError; status: number }
>): Promise<Row[]> {
  const rows: Row[] = [];
  let after: string | undefined;
  while (true) {
    const { data, error, status } = await read(after, 250);
    if (error) throw postgrestError(error, status);
    const last = data.at(-1);
    if (!last) return rows;
    // El cursor por ID evita que una alta o un archivo desplace las páginas ya leídas.
    after = last.id;
    rows.push(...data);
  }
}
