import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Appointment, Barber, Language } from '@/lib/booking';

function useBookingState() {
  const [lang, setLang] = useState<Language>('el');
  const [textSize, setTextSize] = useState(0);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset['textSize'] = String(textSize);
  }, [lang, textSize]);
  const [selected, setSelected] = useState<string[]>([]);
  const [barber, setBarber] = useState<Barber>('any');
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState<'confirmed' | 'updated' | 'cancelled' | null>(null);
  return { lang, setLang, textSize, setTextSize, selected, setSelected, barber, setBarber, appointment, setAppointment, editing, setEditing, notice, setNotice };
}
const BookingContext = createContext<ReturnType<typeof useBookingState> | null>(null);
export function BookingProvider({ children }: { children: ReactNode }) {
  const state = useBookingState();
  return <BookingContext.Provider value={state}>{children}</BookingContext.Provider>;
}
export function useBooking() {
  const value = useContext(BookingContext);
  if (!value) throw new Error('BookingProvider is required');
  return value;
}