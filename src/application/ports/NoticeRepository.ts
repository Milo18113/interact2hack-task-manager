import type { Notice } from '../../domain';

/**
 * Port de avisos (E5; spec 00 §3.1 `avisos`, §3.3 y RPC). Contrato front ↔ back: lo
 * implementa Juanda. Solo para estudiantes: un administrador no tiene avisos (R23.5).
 * Con la opción C (plan §2.1) ya no hay `getNews`/`dismissNews`: Novedades dejó de ser un
 * resumen aparte y sus tipos son avisos más.
 */
export interface NoticeRepository {
  /** Todos los avisos del estudiante, del más reciente al más antiguo (R26.2). */
  listMine(): Promise<Notice[]>;
  /** Cuántos no ha leído; es el contador de la Campana (R26.3). */
  countUnread(): Promise<number>;
  /** Marca todos como leídos al abrir el Panel de avisos (R26.4). */
  markAllRead(): Promise<void>;
  /** Crea los avisos que dependen de la hora: próxima a vencer y vencida (`sincronizar_avisos`, R23.2, R23.3). Idempotente. */
  syncTimeNotices(): Promise<void>;
}
