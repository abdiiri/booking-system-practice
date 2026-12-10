import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Plane, Phone, Mail, MapPin, MessageCircle, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase';
import { useBrand } from '@/hooks/useBrand';
import { useTheme } from '@/contexts/ThemeContext';
import type { Company } from '@/hooks/useAuth';
import NotFound from './NotFound';

type Item = { id: string; title: string; description?: string; image_url?: string; category?: string; capacity?: number; job_title?: string; phone?: string };
const load = (t: string, id: string) => supabase.from(t).select('*').eq('company_id', id).eq('is_active', true).order('display_order');

const Block = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section id={id} className="container-custom py-16">
    <h2 className="text-3xl md:text-4xl mb-8 text-center">{title}</h2>{children}
  </section>
);
const Cards = ({ items, round }: { items: Item[]; round?: boolean }) => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
    {items.map((i, k) => (
      <motion.div key={i.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * 0.05 }} className="rounded-2xl border bg-card overflow-hidden lift">
        {i.image_url ? <img src={i.image_url} alt={i.title} className={`w-full h-44 object-cover ${round ? 'object-top' : ''}`} /> : <div className="h-44 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center"><Plane className="w-10 h-10 text-primary/60" /></div>}
        <div className="p-4"><h3 className="text-base">{i.title}</h3>
          <p className="text-xs text-muted-foreground mt-1">{[i.category, i.capacity && `${i.capacity} seats`, i.job_title, i.phone].filter(Boolean).join(' · ')}</p>
          {i.description && <p className="text-sm text-muted-foreground mt-2">{i.description}</p>}</div>
      </motion.div>
    ))}
  </div>
);

const CompanySite = () => {
  const { slug } = useParams();
  const { theme, toggleTheme } = useTheme();
  const [co, setCo] = useState<Company | null | undefined>(undefined);
  const [d, setD] = useState<Record<string, Item[]>>({});
  const [form, setForm] = useState({ name: '', email: '', phone: '', service_type: '', destination: '', notes: '' });
  const [sending, setSending] = useState(false);
  useBrand(co);

  useEffect(() => {
    supabase.from('companies').select('*').eq('slug', slug).maybeSingle().then(async ({ data }) => {
      setCo(data as Company | null);
      if (!data) return;
      document.title = `${data.name} | ${data.tagline ?? ''}`;
      const [services, fleet, staff, gallery, partners] = await Promise.all(['services', 'fleet', 'staff', 'gallery', 'partners'].map((t) => load(t, data.id)));
      setD({ services: services.data || [], fleet: fleet.data || [], staff: staff.data || [], gallery: gallery.data || [], partners: partners.data || [] });
    });
  }, [slug]);

  if (co === undefined) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  if (!co) return <NotFound />;
  if (co.is_active === false) return (
    <div className="min-h-screen grid place-items-center bg-muted/30 p-6 text-center"><div className="max-w-md space-y-2">
      <h1 className="text-3xl">{co.name}</h1><p className="text-muted-foreground">This website is temporarily unavailable. Please check back later.</p>
      <Link to="/" className="text-primary underline text-sm">Go to SkyDesk</Link></div></div>
  );

  const send = async () => {
    if (!form.name || !form.email || !form.phone) return toast.error('Name, email and phone are required');
    setSending(true);
    const { error } = await supabase.from('bookings').insert({ ...form, company_id: co.id });
    setSending(false);
    if (error) return toast.error('Could not send. Please try again.');
    toast.success('Request sent! We will contact you shortly.');
    setForm({ name: '', email: '', phone: '', service_type: '', destination: '', notes: '' });
  };
  const f = (k: keyof typeof form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }) });
  const wa = co.whatsapp?.replace(/\D/g, '');

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 inset-x-0 z-50 bg-black/30 backdrop-blur-xl border-b border-white/10 text-white">
        <div className="container-custom flex items-center justify-between h-16">
          <a href="#top" className="flex items-center gap-3 font-poppins font-bold">
            {co.logo_url ? <img src={co.logo_url} alt={co.name} className="h-10 w-10 object-contain rounded-lg bg-white/90 p-1" /> : <Plane className="w-6 h-6 text-accent" />}
            <span className="hidden sm:block">{co.name}</span>
          </a>
          <nav className="hidden md:flex gap-6 text-sm text-white/80">
            {['services', 'fleet', 'team', 'gallery', 'contact'].filter((s) => s === 'contact' || d[s === 'team' ? 'staff' : s]?.length).map((s) => <a key={s} href={`#${s}`} className="hover:text-white capitalize">{s}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-white/10" aria-label="Toggle theme">{theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
            <a href="#contact"><Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">Book now</Button></a>
          </div>
        </div>
      </header>

      <section id="top" className="hero-bg text-white pt-32 pb-24 md:pt-44 md:pb-36">
        <div className="container-custom max-w-4xl text-center">
          {co.logo_url && <motion.img initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} src={co.logo_url} alt="" className="h-24 mx-auto mb-6 object-contain rounded-2xl bg-white/90 p-3 shadow-2xl" />}
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-6xl font-bold">{co.name}</motion.h1>
          <p className="mt-5 text-xl text-white/80">{co.tagline}</p>
          <div className="mt-8 flex gap-4 justify-center"><a href="#contact"><Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">Book your journey</Button></a><a href="#services"><Button size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">Our services</Button></a></div>
        </div>
      </section>

      {!!d.services?.length && <Block id="services" title="Our services"><Cards items={d.services} /></Block>}
      {co.about && <section className="bg-muted/50"><Block id="about" title="About us"><p className="max-w-3xl mx-auto text-center text-muted-foreground whitespace-pre-line">{co.about}</p></Block></section>}
      {!!d.fleet?.length && <Block id="fleet" title="Our fleet"><Cards items={d.fleet} /></Block>}
      {!!d.staff?.length && <section className="bg-muted/50"><Block id="team" title="Meet the team"><Cards items={d.staff} round /></Block></section>}
      {!!d.gallery?.length && <Block id="gallery" title="Gallery"><div className="columns-2 md:columns-3 gap-4 [&>img]:mb-4">{d.gallery.map((g) => <img key={g.id} src={g.image_url} alt={g.title} className="rounded-xl w-full" />)}</div></Block>}
      {!!d.partners?.length && <Block id="partners" title="Our partners"><div className="flex flex-wrap gap-8 justify-center items-center">{d.partners.map((p) => p.image_url ? <img key={p.id} src={p.image_url} alt={p.title} className="h-12 object-contain grayscale hover:grayscale-0 transition" /> : <span key={p.id} className="font-semibold text-muted-foreground">{p.title}</span>)}</div></Block>}

      <section className="bg-muted/50"><Block id="contact" title="Book with us">
        <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
          <div className="space-y-4 text-sm">
            {co.phone && <p className="flex gap-3"><Phone className="w-5 h-5 text-primary" />{co.phone}</p>}
            {co.email && <p className="flex gap-3"><Mail className="w-5 h-5 text-primary" />{co.email}</p>}
            {co.address && <p className="flex gap-3"><MapPin className="w-5 h-5 text-primary" />{co.address}</p>}
          </div>
          <div className="rounded-2xl bg-card border p-6 space-y-3">
            <Input placeholder="Full name *" {...f('name')} /><Input placeholder="Email *" type="email" {...f('email')} /><Input placeholder="Phone *" {...f('phone')} />
            <Input placeholder="Service (e.g. flight, visa)" {...f('service_type')} /><Input placeholder="Destination" {...f('destination')} />
            <Textarea placeholder="Notes" {...f('notes')} /><Button className="w-full" disabled={sending} onClick={send}>{sending ? 'Sending…' : 'Send request'}</Button>
          </div>
        </div>
      </Block></section>

      <footer className="bg-[hsl(222_47%_7%)] text-white/60 text-center text-sm py-8">© {new Date().getFullYear()} {co.name}. Powered by <Link to="/" className="text-white/80 hover:text-white">SkyDesk</Link></footer>
      {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello, I would like to make a booking with ${co.name}.`)}`} target="_blank" rel="noreferrer" className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl hover:scale-110 transition" aria-label="WhatsApp"><MessageCircle className="w-7 h-7" /></a>}
    </div>
  );
};
export default CompanySite;
