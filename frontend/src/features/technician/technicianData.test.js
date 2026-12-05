import { describe, expect, it } from 'vitest';
import { clinicDate, formatSubmittedAt, performerLabel, quickRange, groupStatusOf, isServiceCheckedIn, serviceForAction } from './technicianData';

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

const svc = (status, { id = 1, ...extra } = {}) => ({ id: `${status}-${id}`, status, isSkipped: false, ...extra });

describe('groupStatusOf', () => {
  it('never falls back to WAITING once every service was performed', () => {
    expect(groupStatusOf([svc('PENDING_RESULT'), svc('PENDING_RESULT', { id: 2 })])).toBe('PENDING_RESULT');
    expect(groupStatusOf([svc('PENDING_RESULT'), svc('COMPLETED')])).toBe('PENDING_RESULT');
  });

  it('puts the work still to do first', () => {
    expect(groupStatusOf([svc('PENDING_RESULT'), svc('IN_PROGRESS')])).toBe('IN_PROGRESS');
    expect(groupStatusOf([svc('PENDING_RESULT'), svc('WAITING')])).toBe('WAITING');
    expect(groupStatusOf([svc('WAITING', { isSkipped: true }), svc('PENDING_RESULT')])).toBe('SKIPPED');
    expect(groupStatusOf([svc('COMPLETED'), svc('CANCELLED')])).toBe('COMPLETED');
    expect(groupStatusOf([svc('CANCELLED')])).toBe('CANCELLED');
  });
});

describe('isServiceCheckedIn', () => {
  it('counts a performed service as checked in', () => {
    expect(isServiceCheckedIn(svc('PENDING_RESULT'))).toBe(true);
    expect(isServiceCheckedIn(svc('WAITING'))).toBe(false);
    expect(isServiceCheckedIn(svc('WAITING', { queueNumber: 3 }))).toBe(true);
  });
});

describe('serviceForAction', () => {
  it('picks the service in the row status', () => {
    const group = { status: 'WAITING', roomServices: [svc('PENDING_RESULT'), svc('WAITING', { id: 2 })] };
    expect(serviceForAction(group).id).toBe('WAITING-2');
    const skipped = { status: 'SKIPPED', roomServices: [svc('PENDING_RESULT'), svc('WAITING', { id: 3, isSkipped: true })] };
    expect(serviceForAction(skipped).id).toBe('WAITING-3');
  });
});
