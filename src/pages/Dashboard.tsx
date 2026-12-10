import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ExternalLink, LogOut, Trash2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase';
import { useAuth, Company } from '@/hooks/useAuth';
import { useBrand } from '@/hooks/useBrand';
import { LESSONS } from '@/lib/gds';
import ManageList, { uploadAsset } from '@/components/dashboard/ManageList';
import Tickets from '@/components/dashboard/Tickets';

type Row = Record<string, any>;

const Bookings = ({ company, canDelete }: { company: Company; canDelete: boolean }) => {
  const [rows, setRows] = useState<Row[]>([]);
  const load = useCallback(() => { supabase.from('bookings').select('*').eq('company_id', company.id).order('created_at', { ascending: false }).then(({ data }) => setRows(data || [])); }, [company.id]);
  useEffect(load, [load]);
  const setStatus = async (id: string, status: string) => { await supabase.from('bookings').update({ status }).eq('id', id); load(); };
  const del = async (id: string) => { if (confirm('Delete booking?')) { await supabase.from('bookings').delete().eq('id', id); load(); } };
  return (
    <div className="space-y-3">
      {rows.map((b) => (
        <div key={b.id} className="rounded-xl border bg-card p-4 flex flex-wrap gap-4 justify-between">
          <div className="text-sm"><p className="font-semibold">{b.name} <span className="text-xs font-normal text-muted-foreground">{new Date(b.created_at).toLocaleString()}</span></p>
            <p className="text-muted-foreground">{b.email} · {b.phone}</p><p>{[b.service_type, b.destination].filter(Boolean).join(' → ')}</p>{b.notes && <p className="text-muted-foreground italic">{b.notes}</p>}</div>
          <div className="flex items-center gap-2">
            <select className="border rounded-md bg-background text-sm px-2 py-1" value={b.status} onChange={(e) => setStatus(b.id, e.target.value)}><option value="pending">Pending</option><option value="processed">Processed</option><option value="cancelled">Cancelled</option></select>
            {canDelete && <Button size="icon" variant="ghost" onClick={() => del(b.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>}
          </div>
        </div>
      ))}
      {!rows.length && <p className="text-sm text-muted-foreground">No bookings yet. Share your site link to start receiving requests.</p>}
    </div>
  );
};

const Branding = ({ company, onSaved }: { company: Company; onSaved: () => void }) => {
  const [c, setC] = useState<Company>(company);
  const set = (k: keyof Company) => (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => setC({ ...c, [k]: e.target.value });
  useBrand(c);
  const save = async () => {
    const fields = ['name', 'tagline', 'about', 'logo_url', 'primary_color', 'secondary_color', 'accent_color', 'phone', 'email', 'address', 'whatsapp', 'ticket_terms'] as const;
    const payload = Object.fromEntries(fields.map((k) => [k, (c as any)[k] ?? null]));
    const { error } = await supabase.from('companies').update(payload).eq('id', c.id);
    if (error) return toast.error(error.message);
    toast.success('Branding saved'); onSaved();
  };
  const logo = async (f?: File) => { if (f) try { setC({ ...c, logo_url: await uploadAsset(c.id, f) }); } catch (e) { toast.error((e as Error).message); } };
  const text = (k: keyof Company, label: string) => <div><label className="text-xs text-muted-foreground">{label}</label><Input value={(c[k] as string) ?? ''} onChange={set(k)} /></div>;
  const color = (k: 'primary_color' | 'secondary_color' | 'accent_color', label: string) => <div><label className="text-xs text-muted-foreground block">{label}</label><input type="color" value={c[k]} onChange={set(k)} className="h-10 w-full rounded-md border bg-transparent" /></div>;
  return (
    <div className="grid md:grid-cols-2 gap-4 max-w-3xl">
      <div className="md:col-span-2 flex items-center gap-4">{c.logo_url ? <img src={c.logo_url} className="h-16 w-16 rounded-xl object-contain border bg-white p-1" /> : <div className="h-16 w-16 rounded-xl border grid place-items-center text-xs text-muted-foreground">Logo</div>}
        <Input type="file" accept="image/*" onChange={(e) => logo(e.target.files?.[0])} /></div>
      {text('name', 'Company name')}{text('tagline', 'Slogan / tagline')}
      {color('primary_color', 'Primary colour')}{color('secondary_color', 'Secondary colour')}{color('accent_color', 'Accent colour')}<div />
      {text('phone', 'Phone')}{text('email', 'Email')}{text('whatsapp', 'WhatsApp number (with country code)')}{text('address', 'Address')}
      <div className="md:col-span-2"><label className="text-xs text-muted-foreground">Ticket terms (printed at the bottom of every ticket)</label><Textarea rows={3} value={(c as any).ticket_terms ?? ''} onChange={(e) => setC({ ...c, ticket_terms: e.target.value } as Company)} /></div>
      <div className="md:col-span-2"><label className="text-xs text-muted-foreground">About us</label><Textarea rows={5} value={c.about ?? ''} onChange={set('about')} /></div>
      <Button className="md:col-span-2" onClick={save}>Save changes</Button>
    </div>
  );
};

const Students = ({ company }: { company: Company }) => {
  const [code, setCode] = useState('');
  const [rows, setRows] = useState<{ name: string; scores: Record<string, number> }[]>([]);
  useEffect(() => {
    supabase.from('company_secrets').select('join_code').eq('company_id', company.id).maybeSingle().then(({ data }) => setCode(data?.join_code ?? ''));
    (async () => {
      const { data: m } = await supabase.from('company_members').select('user_id').eq('company_id', company.id).eq('role', 'student');
      const ids = (m || []).map((x) => x.user_id);
      if (!ids.length) return setRows([]);
      const [{ data: p }, { data: pr }] = await Promise.all([
        supabase.from('profiles').select('user_id, full_name, email').in('user_id', ids),
        supabase.from('training_progress').select('user_id, lesson_key, score').in('user_id', ids),
      ]);
      setRows(ids.map((id) => { const pf = p?.find((x) => x.user_id === id); return { name: pf?.full_name || pf?.email || id.slice(0, 8), scores: Object.fromEntries((pr || []).filter((x) => x.user_id === id).map((x) => [x.lesson_key, x.score])) }; }));
    })();
  }, [company.id]);
  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-card p-4 flex items-center gap-3 w-fit"><span className="text-sm text-muted-foreground">Class join code</span><code className="text-xl font-bold tracking-widest">{code}</code>
        <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(code); toast.success('Copied'); }}><Copy className="w-4 h-4" /></Button></div>
      <p className="text-sm text-muted-foreground">Students register at <b>/auth?mode=student</b> and enter this code to appear below.</p>
      <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm"><thead className="bg-muted/60"><tr><th className="text-left p-3">Student</th>{LESSONS.map((l) => <th key={l.key} className="p-3 text-left">{l.title}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.name} className="border-t"><td className="p-3 font-medium">{r.name}</td>{LESSONS.map((l) => <td key={l.key} className="p-3">{l.key in r.scores ? `${r.scores[l.key]}%` : '—'}</td>)}</tr>)}
          {!rows.length && <tr><td className="p-3 text-muted-foreground" colSpan={LESSONS.length + 1}>No students yet.</td></tr>}</tbody></table></div>
    </div>
  );
};

const Dashboard = () => {
  const { user, loading, memberships, signOut, refresh } = useAuth();
  const m = memberships.find((x) => x.role !== 'student');
  useBrand(m?.company);
  if (loading) return <div className="min-h-screen grid place-items-center text-muted-foreground">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!m) return <Navigate to="/auth?mode=company" replace />;
  const co = m.company, isAdmin = m.role === 'owner' || m.role === 'admin';
  if (co.is_active === false) return (
    <div className="min-h-screen grid place-items-center bg-muted/30 p-6"><div className="max-w-md text-center rounded-2xl border bg-card p-8 space-y-3">
      <h1 className="text-2xl">Account suspended</h1>
      <p className="text-sm text-muted-foreground">{co.name} has been deactivated by the platform administrator. Your public website and booking requests are paused. Please contact support to reactivate it.</p>
      <Button variant="outline" onClick={signOut}>Sign out</Button></div></div>
  );
  const sw = (k: string, f: { key: string; label: string; type?: any }[]) => <ManageList table={k} companyId={co.id} fields={f} />;
  const img = { key: 'image_url', label: 'Image', type: 'image' as const };
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b"><div className="container-custom flex items-center justify-between h-16">
        <div className="flex items-center gap-3 font-poppins font-bold">{co.logo_url && <img src={co.logo_url} className="h-9 w-9 object-contain" />}{co.name}</div>
        <div className="flex items-center gap-2"><Link to={`/c/${co.slug}`} target="_blank"><Button size="sm" variant="outline"><ExternalLink className="w-4 h-4 mr-1" /> View site</Button></Link>
          <Link to="/training"><Button size="sm" variant="outline">Training</Button></Link><Button size="sm" variant="ghost" onClick={signOut}><LogOut className="w-4 h-4" /></Button></div></div></header>
      <main className="container-custom py-8">
        <Tabs defaultValue="bookings">
          <TabsList className="flex-wrap h-auto"><TabsTrigger value="bookings">Bookings</TabsTrigger><TabsTrigger value="tickets">Tickets</TabsTrigger>
            {isAdmin && ['branding', 'services', 'fleet', 'staff', 'gallery', 'partners', 'students'].map((t) => <TabsTrigger key={t} value={t} className="capitalize">{t}</TabsTrigger>)}</TabsList>
          <div className="pt-6">
            <TabsContent value="bookings"><Bookings company={co} canDelete={isAdmin} /></TabsContent>
            <TabsContent value="tickets"><Tickets company={co} isAdmin={isAdmin} /></TabsContent>
            {isAdmin && <>
              <TabsContent value="branding"><Branding company={co} onSaved={refresh} /></TabsContent>
              <TabsContent value="services">{sw('services', [{ key: 'title', label: 'Title' }, { key: 'description', label: 'Description', type: 'textarea' }, img, { key: 'display_order', label: 'Order', type: 'number' }])}</TabsContent>
              <TabsContent value="fleet">{sw('fleet', [{ key: 'title', label: 'Name / model' }, { key: 'category', label: 'Type (Aircraft, Bus, Car…)' }, { key: 'capacity', label: 'Capacity', type: 'number' }, { key: 'registration', label: 'Registration / plate' }, { key: 'description', label: 'Description', type: 'textarea' }, img, { key: 'display_order', label: 'Order', type: 'number' }])}</TabsContent>
              <TabsContent value="staff">{sw('staff', [{ key: 'title', label: 'Full name' }, { key: 'job_title', label: 'Job title' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }, { key: 'image_url', label: 'Photo', type: 'image' }, { key: 'display_order', label: 'Order', type: 'number' }])}</TabsContent>
              <TabsContent value="gallery">{sw('gallery', [{ key: 'title', label: 'Caption' }, { key: 'image_url', label: 'Image', type: 'image' }])}</TabsContent>
              <TabsContent value="partners">{sw('partners', [{ key: 'title', label: 'Partner name' }, { key: 'image_url', label: 'Logo', type: 'image' }])}</TabsContent>
              <TabsContent value="students"><Students company={co} /></TabsContent>
            </>}
          </div>
        </Tabs>
      </main>
    </div>
  );
};
export default Dashboard;
