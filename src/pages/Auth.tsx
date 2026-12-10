import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase';
import { useAuth } from '@/hooks/useAuth';
import { PLATFORM_NAME } from '@/lib/brand';

const Auth = () => {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { user, memberships, signIn, signUp, refresh, isPlatformAdmin } = useAuth();
  const [tab, setTab] = useState(params.get('mode') === 'company' ? 'company' : params.get('mode') === 'student' ? 'student' : 'signin');
  const [f, setF] = useState({ email: '', password: '', name: '', company: '', slug: '', code: '' });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (user && isPlatformAdmin && tab === 'signin') { nav('/admin'); return; }
    if (user && memberships.length && tab === 'signin') nav(memberships.some((m) => m.role !== 'student') ? '/dashboard' : '/training');
  }, [user, memberships, isPlatformAdmin, tab, nav]);

  const go = async (kind: 'signin' | 'company' | 'student') => {
    setBusy(true);
    try {
      if (kind === 'signin') {
        const { error } = await signIn(f.email, f.password);
        if (error) throw error;
        return;
      }
      if (!user) {
        const { error } = await signUp(f.email, f.password, f.name);
        if (error) throw error;
        const { data } = await supabase.auth.getSession();
        if (!data.session) { toast.success('Check your email to confirm, then sign in.'); setTab('signin'); return; }
      }
      if (kind === 'company') {
        const slug = f.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
        const { error } = await supabase.rpc('create_company', { _name: f.company, _slug: slug });
        if (error) throw error;
        await refresh(); toast.success('Company created!'); nav('/dashboard');
      } else if (f.code) {
        const { error } = await supabase.rpc('join_company', { _code: f.code });
        if (error) throw error;
        await refresh(); toast.success('Joined your class!'); nav('/training');
      } else nav('/training');
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };

  const field = (k: keyof typeof f, label: string, type = 'text', ph = '') => (
    <div className="space-y-1"><Label>{label}</Label><Input type={type} value={f[k]} onChange={set(k)} placeholder={ph} /></div>
  );
  const email = <>{field('email', 'Email', 'email')}{field('password', 'Password', 'password')}</>;

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 shadow-2xl">
        <Link to="/" className="flex items-center gap-2 font-poppins font-bold text-lg mb-6"><Plane className="w-5 h-5 text-accent" /> {PLATFORM_NAME}</Link>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid grid-cols-3 w-full"><TabsTrigger value="signin">Sign in</TabsTrigger><TabsTrigger value="company">Company</TabsTrigger><TabsTrigger value="student">Student</TabsTrigger></TabsList>
          <TabsContent value="signin" className="space-y-4 pt-4">{email}<Button className="w-full" disabled={busy} onClick={() => go('signin')}>Sign in</Button></TabsContent>
          <TabsContent value="company" className="space-y-4 pt-4">
            {!user && field('name', 'Your name')}{!user && email}
            {field('company', 'Company name', 'text', 'Wayam Gofa Travel Agency')}
            {field('slug', 'Web address', 'text', 'wayam-gofa')}
            <p className="text-xs text-muted-foreground">Your site will be at /c/{f.slug || 'your-name'}</p>
            <Button className="w-full" disabled={busy} onClick={() => go('company')}>Create company</Button>
          </TabsContent>
          <TabsContent value="student" className="space-y-4 pt-4">
            {!user && field('name', 'Your name')}{!user && email}
            {field('code', 'Class join code (optional)', 'text', 'From your instructor')}
            <Button className="w-full" disabled={busy} onClick={() => go('student')}>Start training</Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
export default Auth;
