import { Link } from '@tanstack/react-router';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/brand/logo';
import { useBooking } from './provider';
import type { ReactNode } from 'react';
import { changeTextSize, textScales } from '@/lib/accessibility';

export function BookingShell({ children, step, back }: { children: ReactNode; step?: number; back?: '/' | '/services' | '/appointments' }) {
  const { lang, setLang, textSize, setTextSize } = useBooking();
  return <div className="app-shell">
    <a href="#main-content" className="skip-link">{lang === 'el' ? 'Μετάβαση στο περιεχόμενο' : 'Skip to content'}</a>
    <header className="site-header">
      <Link to="/" className="header-logo" aria-label={lang === 'el' ? 'Αρχική' : 'Home'}><BrandLogo inline size="sm" /></Link>
      <div className="header-controls">
      <div className="text-size-control" role="group" aria-label={lang === 'el' ? 'Μέγεθος γραμμάτων' : 'Text size'}>
        <Button variant="ghost" size="icon" disabled={textSize === 0} aria-label={lang === 'el' ? 'Μικρότερα γράμματα' : 'Decrease text size'} onClick={() => setTextSize(size => changeTextSize(size, -1))}>Α−</Button>
        <Button variant="ghost" size="icon" disabled={textSize === textScales.length - 1} aria-label={lang === 'el' ? 'Μεγαλύτερα γράμματα' : 'Increase text size'} onClick={() => setTextSize(size => changeTextSize(size, 1))}>Α+</Button>
        <span className="sr-only" role="status">{lang === 'el' ? 'Μέγεθος γραμμάτων' : 'Text size'}: {Math.round((textScales[textSize] ?? 1) * 100)}%</span>
      </div>
      <div className="language-control" role="group" aria-label={lang === 'el' ? 'Γλώσσα' : 'Language'}>
        <Button variant="ghost" size="sm" aria-label={lang === 'el' ? 'Ελληνικά' : 'Greek'} aria-pressed={lang === 'el'} className={lang === 'el' ? 'language-active' : ''} onClick={() => setLang('el')}>ΕΛ</Button><span aria-hidden="true">/</span>
        <Button variant="ghost" size="sm" aria-label={lang === 'el' ? 'Αγγλικά' : 'English'} aria-pressed={lang === 'en'} className={lang === 'en' ? 'language-active' : ''} onClick={() => setLang('en')}>EN</Button>
      </div>
      </div>
    </header>
    <main id="main-content" tabIndex={-1} className={step ? 'booking-main' : 'home-main'}>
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