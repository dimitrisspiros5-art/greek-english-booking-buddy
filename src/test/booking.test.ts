import { describe, expect, it } from 'vitest';
import { totals, validBooking, isAvailable, isBookableDay, minBookableDay, windowDays, windowStartFor } from '@/lib/booking';

describe('Demo booking rules', () => {
  it('prices a haircut at 12 euros for 30 minutes', () => {
    expect(totals(['haircut'])).toEqual({ price: 12, minutes: 30 });
  });
  it('prices a beard trim at 5 euros for 5 minutes', () => {
    expect(totals(['beard'])).toEqual({ price: 5, minutes: 5 });
  });
  it('prices a haircut and beard at 15 euros for 35 minutes', () => {
    expect(totals(['combo'])).toEqual({ price: 15, minutes: 35 });
  });
  it('prices a traditional shave at 8 euros for 20 minutes', () => {
    expect(totals(['shave'])).toEqual({ price: 8, minutes: 20 });
  });
  it('adds the updated service prices and durations together', () => {
    expect(totals(['combo', 'shave'])).toEqual({ price: 23, minutes: 55 });
  });
  it('uses the updated combined duration when validating availability', () => {
    expect(validBooking(['combo', 'shave'], '2026-12-02', '11:30', 'Alex Demo', '6900000000', 'any')).toBe(true);
    expect(validBooking(['combo', 'shave'], '2026-12-02', '12:00', 'Alex Demo', '6900000000', 'any')).toBe(false);
  });
  it('requires at least one service', () => {
    expect(validBooking([], '2026-12-02', '09:00', 'Demo', '6900000000', 'any')).toBe(false);
  });
  it('rejects blank name', () => {
    expect(validBooking(['haircut'], '2026-12-02', '09:00', '  ', '6900000000', 'any')).toBe(false);
  });
  it('rejects blank phone', () => {
    expect(validBooking(['haircut'], '2026-12-02', '09:00', 'Demo', ' ', 'any')).toBe(false);
  });
  it('does not allow booked slots', () => {
    expect(isAvailable('2026-12-02', '12:30', 'any', 30)).toBe(false);
    expect(validBooking(['haircut'], '2026-12-02', '12:30', 'Demo', '6900000000', 'any')).toBe(false);
  });
  it('allows an available slot with fictional customer details', () => {
    expect(validBooking(['haircut'], '2026-12-02', '09:00', 'Alex Demo', '6900000000', 'any')).toBe(true);
  });
  it('prevents a long appointment from overlapping a booked slot', () => {
    expect(isAvailable('2026-12-02', '12:00', 'any', 40)).toBe(false);
  });
  it('disables past dates and allows far-future dates in the calendar', () => {
    const now = new Date(2026, 11, 5, 12);
    expect(minBookableDay(now)).toBe('2026-12-06');
    expect(isBookableDay('2026-12-04', now)).toBe(false);
    expect(isBookableDay('2026-12-05', now)).toBe(false);
    expect(isBookableDay('2026-12-06', now)).toBe(true);
    expect(isBookableDay('2027-02-18', now)).toBe(true);
    expect(validBooking(['haircut'], '2026-12-04', '09:00', 'Alex Demo', '6900000000', 'any', '2026-12-06')).toBe(false);
    expect(validBooking(['haircut'], '2027-02-18', '09:00', 'Alex Demo', '6900000000', 'any', '2026-12-06')).toBe(true);
  });
  it('aligns the 5-day quick row with a date chosen from the full calendar', () => {
    expect(windowStartFor('2026-12-08', '2026-12-06')).toBe('2026-12-06');
    const futureStart = windowStartFor('2027-02-18', '2026-12-06');
    expect(futureStart).toBe('2027-02-16');
    expect(windowDays(futureStart, 5)).toContain('2027-02-18');
  });
});