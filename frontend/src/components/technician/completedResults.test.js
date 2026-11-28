import { describe, expect, it } from 'vitest';

import { clinicDate, formatSubmittedAt, performerLabel, quickRange } from './completedResults';

describe('completedResults – dates in clinic time (Asia/Ho_Chi_Minh)', () => {
  it('uses the clinic date, not the computer one', () => {
    // 18:30 UTC ngay 07/11 = 01:30 ngay 08/11 gio VN
    expect(clinicDate(new Date('2026-11-07T18:30:00Z'))).toBe('2026-11-08');
  });

  it('covers today, or the last 7 days including today', () => {
    const now = new Date('2026-11-08T03:00:00Z');
    expect(quickRange('TODAY', now)).toEqual({ fromDate: '2026-11-08', toDate: '2026-11-08' });
    expect(quickRange('LAST_7_DAYS', now)).toEqual({ fromDate: '2026-11-02', toDate: '2026-11-08' });
  });

  it('formats the submit time as dd/MM/yyyy HH:mm', () => {
    expect(formatSubmittedAt('2026-11-08T16:45:00Z')).toBe('08/11/2026 23:45');
    expect(formatSubmittedAt(null)).toBe('—');
  });

  it('marks the signed-in technician with "(Tôi)"', () => {
    expect(performerLabel({ name: 'Lê Thị Mai', current: true })).toBe('Lê Thị Mai (Tôi)');
    expect(performerLabel({ name: 'Trần Văn An', current: false })).toBe('Trần Văn An');
  });
});
