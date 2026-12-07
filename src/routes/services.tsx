import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Check, Scissors, Users, Sparkles, Slice } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingShell, PageTitle } from '@/components/booking/shell';
import { useBooking } from '@/components/booking/provider';
import { services, totals, barberName, type Barber } from '@/lib/booking';
import { pageMeta } from '@/lib/page-meta';
import thomas from '@/assets/thomas.webp.asset.json';
import nikos from '@/assets/nikos.webp.asset.json';

export const Route = createFileRoute('/services')({ component: Services, head: () => pageMeta('Υπηρεσίες & κουρέας', 'Επίλεξε υπηρεσία, διάρκεια, κόστος και κουρέα στο TG Barber Studio.') });
function Services() {
  const { lang, selected, setSelected, barber, setBarber } = useBooking();
  const el = lang === 'el';
  const total = totals(selected);
  return <BookingShell step={1} back="/"><PageTitle eyebrow={el ? 'ΤΟ ΡΑΝΤΕΒΟΥ ΣΟΥ' : 'YOUR APPOINTMENT'} title={el ? 'Επιλογή υπηρεσίας & Κουρέα' : 'Service & barber'} subtitle={el ? 'Η περιποίηση που σου ταιριάζει.' : 'Grooming that suits you.'}/>
    <section><h2 className="section-heading">{el ? 'Υπηρεσίες' : 'Services'}<span>{el ? 'Διάρκεια / Τιμή' : 'Duration / Price'}</span></h2>
    <div className="service-list">{services.map(s => { const active = selected.includes(s.id); const Icon = s.icon === 'scissors' ? Scissors : s.icon === 'shave' ? Sparkles : Slice; return <Button key={s.id} variant={active ? 'selected' : 'choice'} className="service-choice" aria-label={`${s[lang]}, ${s.minutes} ${el ? 'λεπτά' : 'minutes'}, ${s.price} ${el ? 'ευρώ' : 'euros'}`} aria-pressed={active} onClick={() => setSelected(active ? selected.filter(id => id !== s.id) : [...selected, s.id])}><span className="service-icon"><Icon size={23} strokeWidth={1.4}/></span><span className="service-name">{s[lang]}<span>{s.minutes}{el ? ' λεπτά' : ' min'}</span></span><span className="service-price">{s.price} €</span><span className={active ? 'selection-check checked' : 'selection-check'}>{active && <Check size={13}/>}</span></Button>; })}</div></section>
    <section className="barber-section"><h2 className="section-heading">{el ? 'Επιλογή κουρέα' : 'Choose your barber'}</h2><div className="barber-grid">{(['thomas', 'nikos', 'any'] as Barber[]).map(b => <Button key={b} variant="ghost" className={`barber-choice ${barber === b ? 'barber-selected' : ''}`} aria-label={`${el ? 'Κουρέας' : 'Barber'}: ${barberName(b, lang)}`} aria-pressed={barber === b} onClick={() => setBarber(b)}><span className="barber-avatar">{b === 'any' ? <Users size={29} strokeWidth={1.3}/> : <img src={b === 'thomas' ? thomas.url : nikos.url} alt=""/>}{barber === b && <span className="barber-check"><Check size={12}/></span>}</span><span>{barberName(b, lang)}</span></Button>)}</div></section>
    <div className="booking-bottom"><div className="total-line" role="status" aria-live="polite"><span>{el ? 'Σύνολο' : 'Total'}{selected.length > 0 && <small> · {total.minutes}{el ? ' λεπτά' : ' min'}</small>}</span><strong>{total.price} €</strong></div><Button variant="booking" size="action" className="w-full" disabled={selected.length === 0} asChild={selected.length > 0}>{selected.length > 0 ? <Link to="/time">{el ? 'Επιλογή ημέρας & ώρας' : 'Choose day & time'}<ArrowRight className="action-arrow"/></Link> : <>{el ? 'Επιλογή ημέρας & ώρας' : 'Choose day & time'}<ArrowRight className="action-arrow"/></>}</Button><p className="demo-note">{el ? 'Δοκιμαστική κράτηση · Χωρίς πληρωμές' : 'Demo booking · No payments'}</p></div>
  </BookingShell>;
}