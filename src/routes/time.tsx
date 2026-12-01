import { useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Scissors } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookingShell, PageTitle } from '@/components/booking/shell';
import { useBooking } from '@/components/booking/provider';
import { nextDays, formatDay, times, totals, services, barberName, validBooking, isAvailable } from '@/lib/booking';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/time')({ component: Time, head: () => pageMeta('Μέρα & Ώρα', 'Επίλεξε διαθέσιμη ημέρα και ώρα για το δοκιμαστικό ραντεβού σου.') });
function Time() {
  const { lang, selected, barber, appointment, setAppointment, editing, setEditing, setNotice } = useBooking();
  const navigate = useNavigate();
  const [days] = useState(nextDays);
  const [day, setDay] = useState(editing && appointment ? appointment.day : days[0] ?? '');
  const [time, setTime] = useState('');
  const [offset, setOffset] = useState(() => editing && appointment ? Math.max(0, Math.min(9, days.indexOf(appointment.day))) : 0);
  const [name, setName] = useState(editing && appointment ? appointment.name : '');
  const [phone, setPhone] = useState(editing && appointment ? appointment.phone : '');
  const [error, setError] = useState(false);
  const el = lang === 'el';
  const ids = editing && appointment ? appointment.services : selected;
  const chosenBarber = editing && appointment ? appointment.barber : barber;
  const total = totals(ids);
  if (ids.length === 0) return <BookingShell step={2} back="/services"><PageTitle eyebrow={el ? 'ΤΟ ΡΑΝΤΕΒΟΥ ΣΟΥ' : 'YOUR APPOINTMENT'} title={el ? 'Επίλεξε πρώτα υπηρεσία' : 'Choose a service first'}/><Button variant="booking" size="action" asChild><Link to="/services">{el ? 'Επιλογή υπηρεσίας' : 'Choose a service'}<ArrowRight/></Link></Button></BookingShell>;
  function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!validBooking(ids, day, time, name, phone, chosenBarber)) { setError(true); return; }
    setAppointment({ services: [...ids], barber: chosenBarber, day, time, name: name.trim(), phone: phone.trim() });
    setNotice(editing ? 'updated' : 'confirmed');
    setEditing(false);
    navigate({ to: '/appointments' });
  }
  return <BookingShell step={2} back={editing ? '/appointments' : '/services'}><PageTitle eyebrow={el ? (editing ? 'ΑΛΛΑΓΗ ΡΑΝΤΕΒΟΥ' : 'ΤΟ ΡΑΝΤΕΒΟΥ ΣΟΥ') : (editing ? 'RESCHEDULE' : 'YOUR APPOINTMENT')} title={el ? 'Μέρα & Ώρα' : 'Day & time'} subtitle={el ? 'Μια στιγμή για τον εαυτό σου.' : 'A moment for yourself.'}/>
    <div className="compact-summary"><Scissors size={19}/><span>{services.filter(s => ids.includes(s.id)).map(s => s[lang]).join(' + ')}<small>{barberName(chosenBarber, lang)} · {total.minutes}{el ? ' λεπτά' : ' min'}</small></span><strong>{total.price} €</strong></div>
    <form onSubmit={confirm} noValidate>
    <section className="date-section"><div className="section-heading"><h2>{formatDay(day, lang, { month: 'long', year: 'numeric' })}</h2><div className="flex gap-1"><Button variant="ghost" size="icon" type="button" disabled={offset === 0} aria-label={el ? 'Προηγούμενες ημέρες' : 'Previous days'} onClick={() => setOffset(Math.max(0, offset - 5))}><ChevronLeft/></Button><Button variant="ghost" size="icon" type="button" disabled={offset >= 9} aria-label={el ? 'Επόμενες ημέρες' : 'Next days'} onClick={() => setOffset(Math.min(9, offset + 5))}><ChevronRight/></Button></div></div>
    <div className="day-grid">{days.slice(offset, offset + 5).map(d => <Button key={d} type="button" variant={day === d ? 'activeSlot' : 'choice'} className="day-choice" aria-pressed={day === d} onClick={() => { setDay(d); setTime(''); }}><span>{formatDay(d, lang, { weekday: 'short' }).replace('.', '')}</span><strong>{Number(d.slice(-2))}</strong></Button>)}</div></section>
    <section className="time-section"><h2 className="section-heading">{el ? 'Διαθέσιμες ώρες' : 'Available times'}<Clock size={15}/></h2><div className="time-grid">{times.map(t => <Button key={t} type="button" variant={time === t ? 'activeSlot' : 'slot'} className="time-choice" disabled={!isAvailable(day, t, chosenBarber, total.minutes)} aria-pressed={time === t} onClick={() => setTime(t)}>{t}</Button>)}</div><div className="availability-key"><span><i className="available-key"/>{el ? 'Διαθέσιμη' : 'Available'}</span><span><i className="unavailable-key"/>{el ? 'Κλεισμένη' : 'Booked'}</span></div></section>
    {!editing && <section className="contact-section"><h2 className="section-heading">{el ? 'Δοκιμαστικά στοιχεία' : 'Demo details'}</h2><div className="contact-grid"><label>{el ? 'Όνομα' : 'Name'}<Input value={name} onChange={e => setName(e.target.value)} placeholder={el ? 'π.χ. Αλέξης Δοκιμή' : 'e.g. Alex Demo'} autoComplete="off" required/></label><label>{el ? 'Τηλέφωνο' : 'Phone'}<Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="690 000 0000" autoComplete="off" required/></label></div></section>}
    {error && <p className="form-error" role="alert">{el ? 'Επίλεξε διαθέσιμη ώρα και συμπλήρωσε όνομα και τηλέφωνο.' : 'Choose an available time and fill in your name and phone.'}</p>}
    <div className="booking-bottom"><Button variant="booking" size="action" className="w-full" type="submit">{el ? (editing ? 'Αποθήκευση νέας ώρας' : 'Επιβεβαίωση ραντεβού') : (editing ? 'Save new time' : 'Confirm appointment')}<ArrowRight className="action-arrow"/></Button><p className="demo-note">{el ? 'Μόνο φανταστικά στοιχεία · Δεν γίνεται πραγματική κράτηση' : 'Fictional details only · No real appointment is made'}</p></div>
    </form>
  </BookingShell>;
}