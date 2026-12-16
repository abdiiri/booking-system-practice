import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plane, Palette, Users, Terminal, Building2, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import InstallButton from '@/components/InstallButton';
import { PLATFORM_NAME } from '@/lib/brand';

const features = [
  { icon: Palette, title: 'White-label for every company', text: 'Each agency gets its own site with logo, name, colours and contact details.' },
  { icon: Plane, title: 'Fleet & staff profiles', text: 'Show your aircraft, buses or vehicles and introduce your team.' },
  { icon: Building2, title: 'Booking desk', text: 'Customers send requests; your team processes them from one dashboard.' },
  { icon: Terminal, title: 'GDS training simulator', text: 'Students practise availability, sell, PNR, fare quote and ticketing in a GDS-style terminal.' },
  { icon: Users, title: 'Classroom tracking', text: 'Share a join code and watch every student\'s lesson scores.' },
  { icon: ShieldCheck, title: 'Private by design', text: 'Row-level security keeps each company\'s data separate.' },
];

const Landing = () => {
  const { user, memberships, signOut, isPlatformAdmin } = useAuth();
  return (
    <div className="min-h-screen bg-background">
      <section className="hero-bg text-white">
        <nav className="container-custom flex items-center justify-between py-5">
          <span className="font-poppins font-bold text-xl flex items-center gap-2"><Plane className="w-6 h-6 text-accent" /> {PLATFORM_NAME}</span>
          <div className="flex items-center gap-3">
            <Link to="/training" className="text-sm text-white/80 hover:text-white">Training</Link>
            <InstallButton />
            {user ? (<>
              {isPlatformAdmin && <Link to="/admin"><Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">Platform admin</Button></Link>}
              {memberships.length > 0 && <Link to="/dashboard"><Button size="sm" variant="secondary">Dashboard</Button></Link>}
              <Button size="sm" variant="ghost" className="text-white" onClick={signOut}>Sign out</Button>
            </>) : <Link to="/auth"><Button size="sm" variant="secondary">Sign in</Button></Link>}
          </div>
        </nav>
        <div className="container-custom py-20 md:py-32 text-center max-w-4xl">
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-6xl font-bold leading-tight">
            One platform for every <span className="text-accent">travel office</span> — and the people learning to run one.
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6 text-lg text-white/75">
            Launch a branded booking website in minutes, manage bookings, fleet and staff, and train students on a GDS-style reservation terminal.
          </motion.p>
          <div className="mt-10 flex flex-wrap gap-4 justify-center">
            <Link to="/auth?mode=company"><Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">Register your company <ArrowRight className="ml-2 w-4 h-4" /></Button></Link>
            <Link to="/training"><Button size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">Try the GDS trainer</Button></Link>
          </div>
        </div>
      </section>
      <section className="container-custom py-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
            className="rounded-2xl border bg-card p-6 lift">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4"><f.icon className="w-6 h-6" /></div>
            <h3 className="text-lg mb-1">{f.title}</h3><p className="text-sm text-muted-foreground">{f.text}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
};
export default Landing;
