import { describe, expect, it } from 'vitest';
import { availableSlots } from './slots';
import { defaultConfig } from '../config/shop';
import type { Appointment } from './types';

const cfg = defaultConfig;
const date = '2030-01-08'; // Tuesday, open
const svc = cfg.services[0];
const barber = cfg.team[0].id;
const appt = (time: string, status: Appointment['status'] = 'confirmed'): Appointment => ({
  id: 'a', serviceId: svc.id, barberId: barber, date, time, name: 'x', phone: '1', note: '', status, createdAt: 0,
});

describe('availableSlots', () => {
  it('returns slots on an open day', () => expect(availableSlots(cfg, [], [], date, barber, svc.duration).length).toBeGreaterThan(5));
  it('removes booked time', () => expect(availableSlots(cfg, [appt('10:00')], [], date, barber, svc.duration)).not.toContain('10:00'));
  it('ignores cancelled', () => expect(availableSlots(cfg, [appt('10:00', 'cancelled')], [], date, barber, svc.duration)).toContain('10:00'));
  it('closed day empty', () => expect(availableSlots(cfg, [], [], '2030-01-06', barber, 30)).toEqual([])); // Sunday
  it('whole-day block empty', () =>
    expect(availableSlots(cfg, [], [{ id: 'b', date, time: null, barberId: null, reason: '' }], date, barber, 30)).toEqual([]));
});
