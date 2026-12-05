import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { totals, validBooking, isAvailable, isBookableDay, minBookableDay, windowDays, windowStartFor, timesForDay, openingShifts, hasDemoBookings } from '@/lib/booking';

describe('Demo booking rules', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 5, 12));
  });
  afterEach(() => vi.useRealTimers());

  it('opens Monday–Friday from 09:00–14:00 and 17:30–21:00', () => {
    for (const day of ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01']) {
      expect(openingShifts(day)).toEqual([[540, 840], [1050, 1260]]);
      expect(timesForDay(day, 30)).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30']);
      expect(isAvailable(day, '20:30', 'any', 30)).toBe(true);
      for (const time of ['08:30', '14:00', '16:00', '17:00', '21:00']) expect(isAvailable(day, time, 'any', 5)).toBe(false);
    }
  });
  it('opens Saturday only from 09:00–16:00', () => {
    expect(openingShifts('2026-12-26')).toEqual([[540, 960]]);
    expect(timesForDay('2026-12-26', 30)).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30']);
    expect(isAvailable('2026-12-26', '15:30', 'any', 30)).toBe(true);
    expect(isAvailable('2026-12-26', '16:00', 'any', 5)).toBe(false);
    expect(isAvailable('2026-12-26', '17:30', 'any', 30)).toBe(false);
  });
  it('disallows Sunday in date selection, slots and submission', () => {
    for (const day of ['2026-12-06', '2026-12-13', '2027-01-03']) {
      expect(isBookableDay(day)).toBe(false);
      expect(openingShifts(day)).toEqual([]);
      expect(timesForDay(day, 30)).toEqual([]);
      expect(isAvailable(day, '09:00', 'any', 30)).toBe(false);
      expect(validBooking(['haircut'], day, '09:00', 'Alex Demo', '6900000000', 'any')).toBe(false);
    }
    expect(minBookableDay()).toBe('2026-12-07');
  });
  it('has only empty fitting slots at exactly 21 days and later for every barber', () => {
    for (const day of ['2026-12-26', '2026-12-28', '2027-02-18', '2028-12-02']) {
      expect(hasDemoBookings(day)).toBe(false);
      for (const barber of ['thomas', 'nikos', 'any'] as const) {
        for (const duration of [5, 20, 30, 35, 55]) {
          const slots = timesForDay(day, duration);
          expect(slots.length).toBeGreaterThan(0);
          expect(slots.every(time => isAvailable(day, time, barber, duration))).toBe(true);
        }
      }
    }
  });
  it('mixes free and booked slots at 20 days, then releases all slots at 21 days', () => {
    expect(hasDemoBookings('2026-12-25')).toBe(true);
    expect(isAvailable('2026-12-25', '12:30', 'any', 30)).toBe(false);
    expect(isAvailable('2026-12-25', '09:00', 'any', 30)).toBe(true);
    expect(hasDemoBookings('2026-12-26')).toBe(false);
    expect(isAvailable('2026-12-26', '12:30', 'any', 30)).toBe(true);
  });
  it('uses rolling calendar days rather than calendar months, across the year boundary', () => {
    vi.setSystemTime(new Date(2026, 11, 20, 12));
    expect(hasDemoBookings('2027-01-08')).toBe(true);
    expect(isAvailable('2027-01-08', '12:30', 'any', 30)).toBe(false);
    expect(isAvailable('2027-01-08', '09:00', 'any', 30)).toBe(true);
    expect(hasDemoBookings('2027-01-11')).toBe(false);
    expect(isAvailable('2027-01-11', '12:30', 'any', 30)).toBe(true);
  });
  it('counts 21 calendar days across daylight-saving changes', () => {
    const now = new Date(2027, 2, 8, 23, 30);
    expect(hasDemoBookings('2027-03-28', now)).toBe(true);
    expect(hasDemoBookings('2027-03-29', now)).toBe(false);
  });
  it('mixes free and booked slots on nearby weekdays and Saturdays for every barber', () => {
    for (const day of ['2026-12-07', '2026-12-12']) {
      for (const barber of ['thomas', 'nikos', 'any'] as const) {
        const availability = timesForDay(day, 35).map(time => isAvailable(day, time, barber, 35));
        expect(availability).toContain(true);
        expect(availability).toContain(false);
      }
    }
  });
  it('fits the whole service within the weekday shifts, including exact closing times', () => {
    expect(isAvailable('2026-12-28', '13:30', 'any', 30)).toBe(true);
    expect(isAvailable('2026-12-28', '13:30', 'any', 35)).toBe(false);
    expect(isAvailable('2026-12-28', '20:30', 'any', 30)).toBe(true);
    expect(isAvailable('2026-12-28', '20:30', 'any', 35)).toBe(false);
    expect(isAvailable('2026-12-28', '20:00', 'any', 55)).toBe(true);
  });
  it('fits the whole Saturday service before 16:00', () => {
    expect(isAvailable('2026-12-26', '15:30', 'any', 35)).toBe(false);
    expect(isAvailable('2026-12-26', '15:00', 'any', 55)).toBe(true);
  });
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
  it('adds service prices and durations together', () => {
    expect(totals(['combo', 'shave'])).toEqual({ price: 23, minutes: 55 });
  });
  it('validates the combined duration against reservations and shift closing', () => {
    expect(validBooking(['combo', 'shave'], '2026-12-07', '11:30', 'Alex Demo', '6900000000', 'any')).toBe(true);
    expect(validBooking(['combo', 'shave'], '2026-12-07', '12:00', 'Alex Demo', '6900000000', 'any')).toBe(false);
    expect(validBooking(['combo', 'shave'], '2026-12-28', '13:30', 'Alex Demo', '6900000000', 'any')).toBe(false);
  });
  it('requires at least one service', () => {
    expect(validBooking([], '2026-12-07', '09:00', 'Demo', '6900000000', 'any')).toBe(false);
  });
  it('rejects blank name', () => {
    expect(validBooking(['haircut'], '2026-12-07', '09:00', '  ', '6900000000', 'any')).toBe(false);
  });
  it('rejects blank phone', () => {
    expect(validBooking(['haircut'], '2026-12-07', '09:00', 'Demo', ' ', 'any')).toBe(false);
  });
  it('rejects occupied slots at submission', () => {
    expect(validBooking(['haircut'], '2026-12-07', '12:30', 'Demo', '6900000000', 'any')).toBe(false);
  });
  it('allows an available slot with fictional details', () => {
    expect(validBooking(['haircut'], '2026-12-07', '09:00', 'Alex Demo', '6900000000', 'any')).toBe(true);
  });
  it('rejects past, current and invalid dates even without an explicit minimum', () => {
    for (const day of ['2026-12-04', '2026-12-05', '2027-02-30']) {
      expect(isBookableDay(day)).toBe(false);
      expect(validBooking(['haircut'], day, '09:00', 'Alex Demo', '6900000000', 'any')).toBe(false);
    }
    expect(isBookableDay('2027-02-18')).toBe(true);
  });
  it('aligns the 5-day quick row with a date chosen from the full calendar', () => {
    expect(windowStartFor('2026-12-08', '2026-12-07')).toBe('2026-12-07');
    const futureStart = windowStartFor('2027-02-18', '2026-12-07');
    expect(futureStart).toBe('2027-02-16');
    expect(windowDays(futureStart, 5)).toContain('2027-02-18');
  });
});
