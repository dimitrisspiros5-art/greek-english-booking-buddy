import { useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { format } from 'date-fns';
import { el as elLocale, enGB } from 'date-fns/locale';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock, Scissors } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BookingShell, PageTitle } from '@/components/booking/shell';
import { useBooking } from '@/components/booking/provider';
import { minBookableDay, isBookableDay, openingShifts, timesForDay, parseDay, toDayString, shiftDay, windowDays, windowStartFor, formatDay, totals, services, barberName, validBooking, isAvailable } from '@/lib/booking';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/time')({ component: Time, head: () => pageMeta('Μέρα & Ώρα', 'Επίλεξε διαθέσιμη ημέρα και ώρα για το δοκιμαστικό ραντεβού σου.') });
function Time() {
  const { lang, selected, barber, appointment, setAppointment, editing, setEditing, setNotice } = useBooking();
  const navigate = useNavigate();
  const [minDay] = useState(() => minBookableDay());
  const initialDay = editing && appointment && isBookableDay(appointment.day) ? appointment.day : minDay;
  const [day, setDay] = useState(initialDay);
  const [windowStart, setWindowStart] = useState(() => windowStartFor(initialDay, minDay));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => parseDay(initialDay));
  const [calendarDay, setCalendarDay] = useState(initialDay);
  const [time, setTime] = useState('');
  const [name, setName] = useState(editing && appointment ? appointment.name : '');
  const [phone, setPhone] = useState(editing && appointment ? appointment.phone : '');
  const [error, setError] = useState(false);
  const el = lang === 'el';
  const ids = editing && appointment ? appointment.services : selected;
  const chosenBarber = editing && appointment ? appointment.barber : barber;
  const total = totals(ids);
  const times = timesForDay(day, total.minutes);
  const closedSunday = el ? 'Κυριακή: Κλειστά' : 'Sunday: Closed';
  const hours = openingShifts(day).map(([start, end]) => {
    const clock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
    return `${clock(start)} – ${clock(end)}`;
  }).join(' · ');
  const visibleDays = windowDays(windowStart, 5);
  const selectedDate = parseDay(calendarDay);
  const minParsed = parseDay(minDay);
  const minDate = new Date(minParsed.getFullYear(), minParsed.getMonth(), minParsed.getDate());
  if (ids.length === 0) return <BookingShell step={2} back="/services"><PageTitle eyebrow={el ? 'ΤΟ ΡΑΝΤΕΒΟΥ ΣΟΥ' : 'YOUR APPOINTMENT'} title={el ? 'Επίλεξε πρώτα υπηρεσία' : 'Choose a service first'}/><Button variant="booking" size="action" asChild><Link to="/services">{el ? 'Επιλογή υπηρεσίας' : 'Choose a service'}<ArrowRight/></Link></Button></BookingShell>;
  function pickDay(next: string, syncWindow = false) {
    if (next < minDay || !isBookableDay(next)) return;
    if (next !== day) { setDay(next); setTime(''); setError(false); }
    if (syncWindow) setWindowStart(windowStartFor(next, minDay));
  }
  function shiftWindow(delta: number) {
    const next = shiftDay(windowStart, delta);
    setWindowStart(next < minDay ? minDay : next);
  }
  function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!validBooking(ids, day, time, name, phone, chosenBarber, minDay)) { setError(true); return; }
    setAppointment({ services: [...ids], barber: chosenBarber, day, time, name: name.trim(), phone: phone.trim() });
    setNotice(editing ? 'updated' : 'confirmed');
    setEditing(false);
    navigate({ to: '/appointments' });
  }
  return <BookingShell step={2} back={editing ? '/appointments' : '/services'}><PageTitle eyebrow={el ? (editing ? 'ΑΛΛΑΓΗ ΡΑΝΤΕΒΟΥ' : 'ΤΟ ΡΑΝΤΕΒΟΥ ΣΟΥ') : (editing ? 'RESCHEDULE' : 'YOUR APPOINTMENT')} title={el ? 'Μέρα & Ώρα' : 'Day & time'} subtitle={el ? 'Μια στιγμή για τον εαυτό σου.' : 'A moment for yourself.'}/>
    <div className="compact-summary" role="status" aria-live="polite"><Scissors size={19}/><span>{services.filter(s => ids.includes(s.id)).map(s => s[lang]).join(' + ')}<small>{barberName(chosenBarber, lang)} · {total.minutes}{el ? ' λεπτά' : ' min'}</small></span><strong>{total.price} €</strong></div>
    <form onSubmit={confirm} noValidate>
    <section className="date-section"><div className={calendarOpen ? 'quick-days invisible' : 'quick-days'} aria-hidden={calendarOpen} inert={calendarOpen}><div className="section-heading"><h2>{formatDay(day, lang, { month: 'long', year: 'numeric' })}</h2><div className="flex gap-1"><Button variant="ghost" size="icon" type="button" disabled={windowStart <= minDay} aria-label={el ? 'Προηγούμενες ημέρες' : 'Previous days'} onClick={() => shiftWindow(-5)}><ChevronLeft/></Button><Button variant="ghost" size="icon" type="button" aria-label={el ? 'Επόμενες ημέρες' : 'Next days'} onClick={() => shiftWindow(5)}><ChevronRight/></Button></div></div>
    <div className="day-grid">{visibleDays.map(d => <Button key={d} type="button" variant={day === d ? 'activeSlot' : 'choice'} className="day-choice" disabled={!isBookableDay(d)} title={openingShifts(d).length === 0 ? closedSunday : undefined} aria-label={`${formatDay(d, lang, { weekday: 'long', day: 'numeric', month: 'long' })}${openingShifts(d).length === 0 ? ` · ${closedSunday}` : ''}`} aria-pressed={day === d} onClick={() => pickDay(d)}><span>{formatDay(d, lang, { weekday: 'short' }).replace('.', '')}</span><strong>{Number(d.slice(-2))}</strong></Button>)}</div>
    <p className="demo-note">{closedSunday}</p></div>
    <Dialog open={calendarOpen} onOpenChange={open => { if (open) { setCalendarMonth(parseDay(day)); setCalendarDay(day); } setCalendarOpen(open); }}>
      <DialogTrigger asChild>
        <Button type="button" variant="choice" className="calendar-trigger" aria-expanded={calendarOpen}>
          <span><CalendarDays size={15}/>{el ? 'Πλήρες ημερολόγιο' : 'Full calendar'}</span>
          <span className="calendar-trigger-date">{formatDay(day, lang, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="calendar-dialog pointer-events-auto" closeLabel={el ? 'Κλείσιμο ημερολογίου' : 'Close calendar'} aria-describedby={undefined}>
        <div className="calendar-dialog-heading"><CalendarDays size={18}/><DialogTitle>{el ? 'Πλήρες ημερολόγιο' : 'Full calendar'}</DialogTitle></div>
        <Calendar
          mode="single"
          required
          showOutsideDays={false}
          fixedWeeks
          selected={selectedDate}
          onSelect={picked => { if (picked && isBookableDay(toDayString(picked))) setCalendarDay(toDayString(picked)); }}
          month={calendarMonth}
          onMonthChange={setCalendarMonth}
          disabled={[{ before: minDate }, { dayOfWeek: [0] }]}
          startMonth={minDate}
          weekStartsOn={1}
          locale={el ? elLocale : enGB}
          formatters={{ formatCaption: (date, options) => format(date, 'LLLL yyyy', { ...(options?.locale ? { locale: options.locale } : {}) }) }}
          labels={{ labelPrevious: () => (el ? 'Προηγούμενος μήνας' : 'Previous month'), labelNext: () => (el ? 'Επόμενος μήνας' : 'Next month') }}
          className="booking-calendar pointer-events-auto"
        />
         <div className="calendar-footer">
           <div className="calendar-selection" aria-live="polite"><span>{el ? 'Επιλεγμένη:' : 'Selected:'}</span><strong>{formatDay(calendarDay, lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</strong></div>
           <Button type="button" variant="booking" className="calendar-apply" disabled={!isBookableDay(calendarDay)} onClick={() => { pickDay(calendarDay, true); setCalendarOpen(false); }}>{el ? 'Εφαρμογή ημερομηνίας' : 'Apply date'}<ArrowRight size={16}/></Button>
           <span className="calendar-closed-note">{closedSunday}</span>
         </div>
      </DialogContent>
    </Dialog></section>
    <section className="time-section"><h2 className="section-heading">{el ? 'Διαθέσιμες ώρες' : 'Available times'}<Clock size={15}/></h2><p className="opening-hours"><span>{el ? 'Ωράριο' : 'Opening hours'}</span><strong>{hours || closedSunday}</strong></p><div className="time-grid">{times.map(t => <Button key={t} type="button" variant={time === t ? 'activeSlot' : 'slot'} className="time-choice" aria-label={`${t} · ${isAvailable(day, t, chosenBarber, total.minutes) ? (el ? 'Διαθέσιμη ώρα' : 'Available time') : (el ? 'Κλεισμένη ώρα, μη διαθέσιμη' : 'Booked time, unavailable')}`} disabled={!isAvailable(day, t, chosenBarber, total.minutes)} aria-pressed={time === t} onClick={() => setTime(t)}>{t}</Button>)}</div><div className="availability-key"><span><i className="available-key"/>{el ? 'Διαθέσιμη' : 'Available'}</span><span><i className="unavailable-key"/>{el ? 'Κλεισμένη' : 'Booked'}</span></div></section>
    {!editing && <section className="contact-section"><h2 className="section-heading">{el ? 'Δοκιμαστικά στοιχεία' : 'Demo details'}</h2><div className="contact-grid"><label>{el ? 'Όνομα' : 'Name'}<Input value={name} onChange={e => setName(e.target.value)} placeholder={el ? 'π.χ. Αλέξης Δοκιμή' : 'e.g. Alex Demo'} autoComplete="off" required/></label><label>{el ? 'Τηλέφωνο' : 'Phone'}<Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="690 000 0000" autoComplete="off" required/></label></div></section>}
    {error && <p className="form-error" role="alert">{el ? 'Επίλεξε διαθέσιμη ώρα και συμπλήρωσε όνομα και τηλέφωνο.' : 'Choose an available time and fill in your name and phone.'}</p>}
    <div className="booking-bottom"><Button variant="booking" size="action" className="w-full" type="submit">{el ? (editing ? 'Αποθήκευση νέας ώρας' : 'Επιβεβαίωση ραντεβού') : (editing ? 'Save new time' : 'Confirm appointment')}<ArrowRight className="action-arrow"/></Button><p className="demo-note">{el ? 'Μόνο φανταστικά στοιχεία · Δεν γίνεται πραγματική κράτηση' : 'Fictional details only · No real appointment is made'}</p></div>
    </form>
  </BookingShell>;
}