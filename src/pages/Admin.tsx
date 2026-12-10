import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ExternalLink, LogOut, Building2, Users, GraduationCap, CalendarCheck, Power, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase';
import { useAuth } from '@/hooks/useAuth';
import { PLATFORM_NAME } from '@/lib/brand';

interface Co { id: string; slug: string; name: string; logo_url: string | null; is_active: boolean; created_at: string; owner_email: string | null; team_count: number; student_count: number; bookings_count: number; tickets_count: number }
interface Member { user_id: string; full_name: string | null; email: string | null; role: string; joined_at: string }

const Admin = () => {
  const { user, loading, isPlatformAdmin, signOut } = useAuth();
  const [rows, setRows] = useState<Co[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [c, u] = await Promise.all([supabase.rpc('admin_list_companies'), supabase.rpc('admin_total_users')]);
    if (c.error) return toast.error(c.error.message);
    setRows((c.data as Co[]).map((r) => ({ ...r, team_count: +r.team_count, student_count: +r.student_count, bookings_count: +r.bookings_count, tickets_count: +r.tickets_count })));
    setTotalUsers(+(u.data ?? 0));
  }, []);
  useEffect(() => { if (isPlatformAdmin) load(); }, [isPlatformAdmin, load]);

  const toggle = async (c: Co) => {
    const next = !c.is_active;
    if (!confirm(next ? `Activate ${c.name}?` : `Deactivate ${c.name}? Its website and dashboard will stop working and it will stop receiving bookings.`)) return;
    setBusy(c.id);
    const { error } = await supabase.rpc('admin_set_company_active', { _company: c.id, _active: next });
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(`${c.name} ${next ? 'activated' : 'deactivated'}`); load();
  };
  const show = async (id: string) => {
    if (open === id) return setOpen(null);
    setOpen(id); setMembers([]);
    const { data, error } = await supabase.rpc('admin_company_members', { _company: id });
    if (error) return toast.error(error.message);
    setMembers(data as Member[]);
  };

  const list = useMemo(() => rows.filter((r) => (filter === 'all' || (filter === 'active') === r.is_active) && `${r.name} ${r.slug} ${r.owner_email ?? ''}`.toLowerCase().includes(q.toLowerCase())), [rows, q, filter]);
  const sum = (k: 'team_count' | 'student_count' | 'bookings_count') => rows.reduce((a, r) => a + r[k], 0);

  if (loading) return <div className="min-h-screen grid place-items-center text-muted-foreground">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isPlatformAdmin) return (
    <div className="min-h-screen grid place-items-center p-6 text-center"><div className="space-y-3"><h1 className="text-3xl">Access denied</h1><p className="text-muted-foreground text-sm">This page is only for the platform owner.</p><Link to="/" className="text-primary underline text-sm">Back to home</Link></div></div>
  );

  const stat = (icon: React.ReactNode, label: string, v: number) => <div className="rounded-2xl border bg-card p-4 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-primary/10 text-primary grid place-items-center">{icon}</div><div><p className="text-2xl font-bold">{v}</p><p className="text-xs text-muted-foreground">{label}</p></div></div>;
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="hero-bg text-white"><div className="container-custom flex items-center justify-between h-16">
        <span className="font-poppins font-bold">{PLATFORM_NAME} · Platform admin</span>
        <div className="flex gap-2"><Link to="/"><Button size="sm" variant="secondary">Home</Button></Link><Button size="sm" variant="ghost" className="text-white" onClick={signOut}><LogOut className="w-4 h-4" /></Button></div></div></header>
      <main className="container-custom py-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {stat(<Building2 className="w-5 h-5" />, 'Companies', rows.length)}
          {stat(<Power className="w-5 h-5" />, 'Active', rows.filter((r) => r.is_active).length)}
          {stat(<Users className="w-5 h-5" />, 'All users', totalUsers)}
          {stat(<GraduationCap className="w-5 h-5" />, 'Students in companies', sum('student_count'))}
          {stat(<CalendarCheck className="w-5 h-5" />, 'Bookings', sum('bookings_count'))}
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[220px]"><Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" /><Input className="pl-9" placeholder="Search company, address or owner email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {(['all', 'active', 'suspended'] as const).map((f) => <Button key={f} size="sm" variant={filter === f ? 'default' : 'outline'} className="capitalize" onClick={() => setFilter(f)}>{f}</Button>)}
        </div>
        <div className="space-y-3">
          {list.map((c) => (
            <div key={c.id} className="rounded-2xl border bg-card overflow-hidden">
              <div className="p-4 flex flex-wrap items-center gap-4">
                {c.logo_url ? <img src={c.logo_url} className="h-12 w-12 rounded-lg object-contain border bg-white p-1" /> : <div className="h-12 w-12 rounded-lg bg-primary/10 text-primary grid place-items-center font-bold">{c.name[0]}</div>}
                <div className="flex-1 min-w-[180px]"><p className="font-semibold flex items-center gap-2">{c.name}<span className={`text-[10px] px-2 py-0.5 rounded-full ${c.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.is_active ? 'ACTIVE' : 'SUSPENDED'}</span></p>
                  <p className="text-xs text-muted-foreground">/c/{c.slug} · owner {c.owner_email ?? 'unknown'} · created {new Date(c.created_at).toLocaleDateString('en-GB')}</p></div>
                <div className="flex gap-5 text-center text-sm">
                  <div><p className="font-bold">{c.team_count}</p><p className="text-[11px] text-muted-foreground">Team</p></div>
                  <div><p className="font-bold">{c.student_count}</p><p className="text-[11px] text-muted-foreground">Students</p></div>
                  <div><p className="font-bold">{c.bookings_count}</p><p className="text-[11px] text-muted-foreground">Bookings</p></div>
                  <div><p className="font-bold">{c.tickets_count}</p><p className="text-[11px] text-muted-foreground">Tickets</p></div>
                </div>
                <div className="flex gap-2">
                  <Link to={`/c/${c.slug}`} target="_blank"><Button size="icon" variant="ghost" title="Open site"><ExternalLink className="w-4 h-4" /></Button></Link>
                  <Button size="sm" variant="outline" onClick={() => show(c.id)}>Users {open === c.id ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}</Button>
                  <Button size="sm" variant={c.is_active ? 'destructive' : 'default'} disabled={busy === c.id} onClick={() => toggle(c)}>{c.is_active ? 'Deactivate' : 'Activate'}</Button>
                </div>
              </div>
              {open === c.id && (
                <div className="border-t bg-muted/30 p-4 overflow-x-auto">
                  <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                    <tbody>{members.map((m) => <tr key={m.user_id} className="border-t"><td className="py-1.5">{m.full_name || '—'}</td><td>{m.email || '—'}</td><td className="capitalize">{m.role}</td><td>{new Date(m.joined_at).toLocaleDateString('en-GB')}</td></tr>)}
                      {!members.length && <tr><td colSpan={4} className="py-2 text-muted-foreground">Loading…</td></tr>}</tbody></table>
                </div>
              )}
            </div>
          ))}
          {!list.length && <p className="text-sm text-muted-foreground">No companies match.</p>}
        </div>
      </main>
    </div>
  );
};
export default Admin;
