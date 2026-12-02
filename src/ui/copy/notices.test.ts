import { describe, expect, it } from 'vitest';
import type { Notice } from '../../domain';
import { bellAccessibleName, noticeText, noticeTimeLabel, noticeTitle, unreadCounterText } from './notices';

const TZ = 'America/Guayaquil';
const NOW = new Date('2026-12-01T09:35:00-05:00');
const at = (iso: string): Date => new Date(iso);

function notice(overrides: Partial<Notice>): Notice {
  return { id: 'n', taskId: 't', type: 'assigned', data: {}, createdAt: NOW, readAt: null, ...overrides };
}

describe('textos de los avisos por tipo (spec 01 §4.6)', () => {
  it('Cambió el lugar y Cambió la hora y el lugar', () => {
    const place = notice({
      type: 'time_or_place_changed',
      data: { title: 'Charla inaugural', place: 'Aula 101', dueAt: at('2026-12-01T11:00:00-05:00'), changedField: 'place' },
    });
    expect(noticeTitle(place)).toBe('Cambió el lugar');
    expect(noticeText(place, NOW, TZ)).toBe('«Charla inaugural» ahora es en Aula 101');

    const both = { ...place, data: { ...place.data, changedField: 'both' as const } };
    expect(noticeTitle(both)).toBe('Cambió la hora y el lugar');
    expect(noticeText(both, NOW, TZ)).toBe('«Charla inaugural» ahora vence hoy a las 11:00 en Aula 101');
  });

  it('«Cambió la hora» pone la fecha en palabras en minúscula', () => {
    const changed = notice({
      type: 'time_or_place_changed',
      data: { title: 'Check-in', dueAt: at('2026-12-04T10:00:00-05:00'), changedField: 'time' },
    });
    expect(noticeText(changed, NOW, TZ)).toBe('«Check-in» ahora vence en 3 días a las 10:00');
  });

  it('«Próxima a vencer» concuerda según los pasos que faltan', () => {
    const base = { type: 'due_soon' as const, data: { title: 'Check-in', dueAt: at('2026-12-01T10:00:00-05:00') } };
    expect(noticeText(notice({ ...base, data: { ...base.data, pendingSteps: 3 } }), NOW, TZ)).toBe(
      '«Check-in» vence en 25 min · faltan 3 pasos',
    );
    expect(noticeText(notice({ ...base, data: { ...base.data, pendingSteps: 1 } }), NOW, TZ)).toBe(
      '«Check-in» vence en 25 min · falta 1 paso',
    );
    expect(noticeText(notice({ ...base, data: { ...base.data, pendingSteps: 0 } }), NOW, TZ)).toBe(
      '«Check-in» vence en 25 min · ya puedes confirmarla',
    );
  });

  it('los minutos de «Próxima a vencer» se cuentan desde que se creó el aviso', () => {
    const created = notice({
      type: 'due_soon',
      createdAt: at('2026-12-01T09:30:00-05:00'),
      data: { title: 'Check-in', dueAt: at('2026-12-01T10:00:00-05:00'), pendingSteps: 2 },
    });
    // Se lee 5 minutos después de crearse, pero sigue diciendo lo que era cierto al avisar.
    expect(noticeText(created, NOW, TZ)).toBe('«Check-in» vence en 30 min · faltan 2 pasos');
  });

  it('retirado, archivado y completado por otra persona', () => {
    expect(noticeText(notice({ type: 'removed', data: { title: 'Montar el audio' } }), NOW, TZ)).toBe('Te retiraron de «Montar el audio»');
    expect(noticeText(notice({ type: 'archived', data: { title: 'Montar el audio' } }), NOW, TZ)).toBe(
      'Se archivó «Montar el audio». Ya no aparece en tu lista.',
    );
    expect(noticeTitle(notice({ type: 'removed' }))).toBe('Ya no es tuya');
    expect(noticeTitle(notice({ type: 'archived' }))).toBe('Ya no es tuya');
    expect(
      noticeText(notice({ type: 'completed_by_other', createdAt: at('2026-12-01T08:52:00-05:00'), data: { title: 'Kits', actorName: 'Sofía Ruiz' } }), NOW, TZ),
    ).toBe('Sofía Ruiz completó «Kits» · 08:52');
  });

  it('un aviso sin datos no rompe: usa un texto neutro', () => {
    expect(noticeText(notice({ type: 'overdue' }), NOW, TZ)).toBe('«Tarea» venció. Todavía puedes completarla.');
  });
});

describe('hora de cada aviso y contador', () => {
  it('«Hoy · 09:42», «Ayer · 18:10» y «Hace 3 días · 08:00»', () => {
    expect(noticeTimeLabel(at('2026-12-01T09:42:00-05:00'), NOW, TZ)).toBe('Hoy · 09:42');
    expect(noticeTimeLabel(at('2026-11-30T18:10:00-05:00'), NOW, TZ)).toBe('Ayer · 18:10');
    expect(noticeTimeLabel(at('2026-11-28T08:00:00-05:00'), NOW, TZ)).toBe('Hace 3 días · 08:00');
  });

  it('el contador pasa a «9+» y el nombre de la Campana lleva el conteo', () => {
    expect(unreadCounterText(9)).toBe('9');
    expect(unreadCounterText(10)).toBe('9+');
    expect(bellAccessibleName(3)).toBe('Avisos, 3 sin leer');
    expect(bellAccessibleName(0)).toBe('Avisos');
  });
});
