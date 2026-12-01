import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowUpRight, CalendarDays, MapPin, Scissors } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingShell } from '@/components/booking/shell';
import { BrandLogo } from '@/components/brand/logo';
import { useBooking } from '@/components/booking/provider';
import { pageMeta } from '@/lib/page-meta';
import thomas from '@/assets/thomas.webp.asset.json';
import nikos from '@/assets/nikos.webp.asset.json';

export const Route = createFileRoute('/')({ component: Index, head: () => pageMeta('Κρατήσεις', 'Κλείσε το δοκιμαστικό ραντεβού σου στο TG Barber Studio, Σωτήρος 10, Αργοστόλι.') });
function Index() {
  const { lang, setSelected, setEditing, setNotice } = useBooking();
  const el = lang === 'el';
  return <BookingShell><div className="home-content">
    <div className="studio-seal" aria-hidden="true"><span className="seal-top">ARGOSTOLI · KEFALONIA</span><span className="seal-monogram">TG</span><div className="seal-bottom"><span/><Scissors size={26} strokeWidth={1.3}/><span/></div></div>
    <p className="eyebrow home-eyebrow">{el ? 'ΑΝΔΡΙΚΗ ΠΕΡΙΠΟΙΗΣΗ. ΜΕ ΧΑΡΑΚΤΗΡΑ.' : 'MEN’S GROOMING. WITH CHARACTER.'}</p>
    <h1 className="home-title"><BrandLogo size="lg" /></h1>
    <p className="home-address"><MapPin size={16}/>{el ? 'Σωτήρος 10, Αργοστόλι' : '10 Sotiros St, Argostoli'}</p>
    <div className="home-actions"><Button variant="booking" size="action" asChild><Link to="/services" onClick={() => { setSelected([]); setEditing(false); setNotice(null); }}><CalendarDays/>{el ? 'Κλείσε ραντεβού' : 'Book an appointment'}<ArrowUpRight className="action-arrow"/></Link></Button>
    <Button variant="outline" size="action" asChild><Link to="/appointments" onClick={() => setNotice(null)}>{el ? 'Τα ραντεβού μου' : 'My appointments'}<ArrowUpRight className="action-arrow"/></Link></Button></div>
    <div className="home-team"><div className="team-portraits"><img src={thomas.url} alt={el ? 'Θωμάς, δοκιμαστικό πορτρέτο' : 'Thomas, fictional portrait'}/><img src={nikos.url} alt={el ? 'Νίκος, δοκιμαστικό πορτρέτο' : 'Nikos, fictional portrait'}/></div><div><span>{el ? 'Θωμάς & Νίκος' : 'Thomas & Nikos'}</span><p>{el ? 'Οι κουρείς σου.' : 'Your barbers.'}</p></div><Scissors className="team-scissors" size={22} strokeWidth={1.2}/></div>
    <p className="demo-note">{el ? 'Δοκιμαστικές κρατήσεις · Χωρίς λογαριασμό' : 'Demo appointments · No account needed'}</p>
  </div></BookingShell>;
}
