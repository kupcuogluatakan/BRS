export interface Service { id: string; name: string; desc: string; price: number; duration: number /* minutes */ }
export interface Barber { id: string; name: string; title: string; bio: string; photo: string /* '' = built-in art */ }
export interface Testimonial { name: string; text: string; rating: number }
export interface DayHours { open: string; close: string } // 'HH:MM'

export interface ShopConfig {
  id: string;
  brand: { name: string; tagline: string; est: string };
  theme: { accent: string; bg: string; fg: string };
  hero: { eyebrow: string; title: string; subtitle: string; cta: string; image: string };
  about: { title: string; text: string; image: string; stats: { value: string; label: string }[] };
  services: Service[];
  team: Barber[];
  gallery: string[]; // image URLs / data URLs; '' entries render built-in art
  testimonials: Testimonial[];
  contact: { address: string; phone: string; email: string; instagram: string; mapUrl: string };
  hours: Record<number, DayHours | null>; // 0=Sunday … 6=Saturday, null = closed
  slotMinutes: number;
  currency: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';
export interface Appointment {
  id: string; serviceId: string; barberId: string;
  date: string; // YYYY-MM-DD (local)
  time: string; // HH:MM
  name: string; phone: string; note: string;
  status: AppointmentStatus; createdAt: number;
}
/** time === null blocks the whole day (for that barber, or every barber when barberId === null) */
export interface BlockedSlot { id: string; date: string; time: string | null; barberId: string | null; reason: string }
