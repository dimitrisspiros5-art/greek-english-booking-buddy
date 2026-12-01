import { Link } from '@tanstack/react-router';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand/logo';
import { useBooking } from './provider';
import type { ReactNode } from 'react';

export function BookingShell({ children, step, back }: { children: ReactNode; step?: number; back?: '/' | '/services' | '/appointments' }) {
  const { lang, setLang } = useBooking();
  return <div className="app-shell">
    <header className="site-header">
      <Link to="/" className="header-logo" aria-label={lang === 'el' ? 'Αρχική' : 'Home'}><BrandLogo inline size="sm" /></Link>
      <div className="language-control" aria-label={lang === 'el' ? 'Γλώσσα' : 'Language'}>
        <Button variant="ghost" size="sm" aria-pressed={lang === 'el'} className={lang === 'el' ? 'language-active' : ''} onClick={() => setLang('el')}>ΕΛ</Button><span>/</span>
        <Button variant="ghost" size="sm" aria-pressed={lang === 'en'} className={lang === 'en' ? 'language-active' : ''} onClick={() => setLang('en')}>EN</Button>
      </div>
    </header>
    <main className={step ? 'booking-main' : 'home-main'}>
      {step && <div className="step-header">
        {back && <Button variant="ghost" size="icon" asChild><Link to={back} aria-label={lang === 'el' ? 'Επιστροφή' : 'Back'}><ArrowLeft /></Link></Button>}
        <div className="step-track">{[1,2,3].map(n => <span key={n} className={n <= step ? 'step-line is-current' : 'step-line'} />)}</div>
        <span className="step-count">{String(step).padStart(2, '0')} / 03</span>
      </div>}
      {children}
    </main>
    <footer className="site-footer"><span className="footer-brand">TG Barber Studio</span><span><MapPin size={13}/>{lang === 'el' ? 'Σωτήρος 10, Αργοστόλι' : '10 Sotiros St, Argostoli'}</span><span>© {new Date().getFullYear()}</span></footer>
  </div>;
}
export function PageTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return <div className="page-title"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{subtitle && <p className="page-subtitle">{subtitle}</p>}</div>;
}