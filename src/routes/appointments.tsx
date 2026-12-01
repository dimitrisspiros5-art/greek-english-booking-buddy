import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Check, CalendarDays, Clock, MapPin, UserRound, ArrowLeft, ArrowRight, Scissors, X, CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingShell, PageTitle } from '@/components/booking/shell';
import { useBooking } from '@/components/booking/provider';
import { services, totals, formatDay, barberName } from '@/lib/booking';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/appointments')({ component: Appointments, head: () => pageMeta('Τα ραντεβού μου', 'Σύνοψη, αλλαγή ώρας ή ακύρωση του δοκιμαστικού ραντεβού σου στο TG Barber Studio.') });
function Appointments() {
  const { lang, appointment, setAppointment, setEditing, notice, setNotice, setSelected } = useBooking();
  const [cancelling, setCancelling] = useState(false);
  const el = lang === 'el';
  const total = totals(appointment?.services ?? []);
  return <BookingShell step={3} back="/"><div className="confirmation-heading">
    <div className={`success-icon ${!appointment ? 'empty-icon' : ''}`}>{appointment ? <Check size={31} strokeWidth={1.7}/> : notice === 'cancelled' ? <X size={28}/> : <CalendarDays size={28}/>}</div>
    <PageTitle eyebrow={el ? 'ΤΑ ΡΑΝΤΕΒΟΥ ΜΟΥ' : 'MY APPOINTMENTS'} title={appointment ? (el ? notice === 'updated' ? 'Η ώρα ενημερώθηκε!' : notice === 'confirmed' ? 'Το ραντεβού επιβεβαιώθηκε!' : 'Το επόμενο ραντεβού σου' : notice === 'updated' ? 'Your time is updated!' : notice === 'confirmed' ? 'Appointment confirmed!' : 'Your next appointment') : (el ? notice === 'cancelled' ? 'Το ραντεβού ακυρώθηκε.' : 'Δεν έχεις ραντεβού ακόμη.' : notice === 'cancelled' ? 'Appointment cancelled.' : 'No appointments yet.')} {...(appointment ? { subtitle: el ? 'Σε περιμένουμε στο TG Barber Studio.' : 'See you at TG Barber Studio.' } : {})}/>
  </div>
  {appointment ? <><article className="appointment-card"><div className="appointment-status"><span className="status-dot"/>{el ? 'Επιβεβαιωμένο · Δοκιμαστικό' : 'Confirmed · Demo'}</div><div className="appointment-service"><Scissors size={24} strokeWidth={1.4}/><div><h2>{services.filter(s => appointment.services.includes(s.id)).map(s => s[lang]).join(' + ')}</h2><p>{total.minutes}{el ? ' λεπτά' : ' min'} · {total.price} €</p></div></div><div className="appointment-details"><p><UserRound/><span>{barberName(appointment.barber, lang)}</span></p><p><CalendarDays/><span>{formatDay(appointment.day, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></p><p><Clock/><span>{appointment.time}</span></p><p><MapPin/><span>TG Barber Studio<small>{el ? 'Σωτήρος 10, Αργοστόλι' : '10 Sotiros St, Argostoli'}</small></span></p></div><div className="appointment-customer"><span>{appointment.name}</span><span>{appointment.phone}</span></div></article>
  <div className="appointment-actions"><Button variant="booking" size="action" asChild><Link to="/time" onClick={() => setEditing(true)}><CalendarClock/>{el ? 'Αλλαγή ώρας' : 'Change time'}<ArrowRight className="action-arrow"/></Link></Button><Button variant="outline" size="action" onClick={() => setCancelling(true)}><X/>{el ? 'Ακύρωση ραντεβού' : 'Cancel appointment'}</Button></div>
  {cancelling && <div className="cancel-confirm" role="alert"><h2>{el ? 'Να ακυρωθεί το ραντεβού;' : 'Cancel this appointment?'}</h2><div className="flex gap-2"><Button variant="outline" onClick={() => setCancelling(false)}>{el ? 'Όχι, διατήρηση' : 'No, keep it'}</Button><Button variant="destructive" onClick={() => { setAppointment(null); setNotice('cancelled'); setCancelling(false); setEditing(false); }}>{el ? 'Ναι, ακύρωση' : 'Yes, cancel'}</Button></div></div>}
  <p className="demo-note">{el ? 'Δοκιμαστικό ραντεβού · Δεν αποστέλλονται ειδοποιήσεις' : 'Demo appointment · No notifications are sent'}</p></> : <Button variant="booking" size="action" className="w-full" asChild><Link to="/services" onClick={() => { setSelected([]); setEditing(false); setNotice(null); }}>{el ? 'Κλείσε νέο ραντεβού' : 'Book a new appointment'}<ArrowRight className="action-arrow"/></Link></Button>}
  <Button variant="ghost" className="home-return" asChild><Link to="/"><ArrowLeft/>{el ? 'Αρχική' : 'Home'}</Link></Button>
  </BookingShell>;
}