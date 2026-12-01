export type Language = 'el' | 'en';
export type Barber = 'thomas' | 'nikos' | 'any';
export const services = [
  { id: 'haircut', el: 'Κούρεμα', en: 'Haircut', minutes: 30, price: 12, icon: 'scissors' },
  { id: 'beard', el: 'Μούσια', en: 'Beard trim', minutes: 5, price: 5, icon: 'razor' },
  { id: 'combo', el: 'Κούρεμα & Μούσια', en: 'Haircut & beard', minutes: 40, price: 16, icon: 'combo' },
  { id: 'shave', el: 'Παραδοσιακό ξύρισμα', en: 'Traditional shave', minutes: 20, price: 10, icon: 'shave' },
] as const;
export const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '17:00', '17:30', '18:00', '18:30'];
export type Appointment = { services: string[]; barber: Barber; day: string; time: string; name: string; phone: string };
export function totals(ids: string[]) {
  return services.filter(s => ids.includes(s.id)).reduce((a, s) => ({ price: a.price + s.price, minutes: a.minutes + s.minutes }), { price: 0, minutes: 0 });
}
export function isAvailable(day: string, time: string, barber: Barber, duration: number) {
  const index = times.indexOf(time);
  if (index < 0 || !day) return false;
  const [hour, minute] = time.split(':').map(Number);
  if (hour === undefined || minute === undefined) return false;
  const start = hour * 60 + minute;
  const end = start + duration;
  if ((start < 900 && end > 900) || end > 1140) return false;
  const offset = (Number(day.slice(-2)) + (barber === 'nikos' ? 1 : 0)) % 3;
  const occupied = [600 + offset * 30, 750, 1050];
  return occupied.every(b => end <= b || start >= b + 30);
}
export function validBooking(ids: string[], day: string, time: string, name: string, phone: string, barber: Barber) {
  return ids.length > 0 && !!name.trim() && !!phone.trim() && isAvailable(day, time, barber, totals(ids).minutes);
}
export function nextDays() {
  const today = new Date();
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1, 12);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
}
export function formatDay(day: string, lang: Language, options: Intl.DateTimeFormatOptions) {
  return new Date(`${day}T12:00:00`).toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', options);
}
export function barberName(barber: Barber, lang: Language) {
  return barber === 'thomas' ? (lang === 'el' ? 'Θωμάς' : 'Thomas') : barber === 'nikos' ? (lang === 'el' ? 'Νίκος' : 'Nikos') : (lang === 'el' ? 'Όποιος είναι διαθέσιμος' : 'Anyone available');
}