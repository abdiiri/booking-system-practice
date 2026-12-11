import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Copy, Printer, KeyRound, UserMinus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase';
import type { Company } from '@/hooks/useAuth';
import { LESSONS } from '@/lib/gds';
import { studentAdmin } from '@/lib/studentAdmin';
import { printHtml, credentialsHtml, Credential } from '@/lib/print';

interface Row { user_id: string; name: string; email: string; scores: Record<string, number> }
interface Result { name: string; email: string; password?: string; status: 'created' | 'exists' | 'error'; message?: string }

const Students = ({ company }: { company: Company }) => {
  const [code, setCode] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[]>([]);

  const load = useCallback(async () => {
    const { data: m } = await supabase.from('company_members').select('user_id').eq('company_id', company.id).eq('role', 'student');
    const ids = (m || []).map((x) => x.user_id);
    if (!ids.length) return setRows([]);
    const [{ data: p }, { data: pr }] = await Promise.all([
      supabase.from('profiles').select('user_id, full_name, email').in('user_id', ids),
      supabase.from('training_progress').select('user_id, lesson_key, score').in('user_id', ids),
    ]);
    setRows(ids.map((id) => { const pf = p?.find((x) => x.user_id === id); return { user_id: id, name: pf?.full_name || pf?.email || id.slice(0, 8), email: pf?.email || '', scores: Object.fromEntries((pr || []).filter((x) => x.user_id === id).map((x) => [x.lesson_key, x.score])) }; }));
  }, [company.id]);
  useEffect(() => {
    supabase.from('company_secrets').select('join_code').eq('company_id', company.id).maybeSingle().then(({ data }) => setCode(data?.join_code ?? ''));
    load();
  }, [company.id, load]);

  const brand = { name: company.name, logo_url: company.logo_url, primary_color: company.primary_color };
  const loginUrl = `${window.location.origin}/auth`;
  const created = results.filter((r): r is Result & { password: string } => r.status === 'created' && !!r.password);
  const slips = (list: Credential[]) => printHtml(credentialsHtml(list, brand, loginUrl));
  const copyAll = () => { navigator.clipboard.writeText(created.map((r) => `${r.name}\t${r.email}\t${r.password}`).join('\n')); toast.success('Copied'); };

  const create = async () => {
    const students = text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
      const parts = l.split(/[,;\t]/).map((x) => x.trim()).filter(Boolean);
      return { name: parts[0] ?? '', email: parts.length > 1 ? parts[parts.length - 1] : '' };
    });
    if (!students.length) return toast.error('Type one student per line: Full name, email');
    setBusy(true);
    try {
      const r = await studentAdmin<{ results: Result[] }>({ action: 'create-students', company_id: company.id, students });
      setResults(r.results);
      if (r.results.some((x) => x.status === 'created')) { toast.success('Accounts created. Copy or print the passwords now.'); setText(''); load(); }
      else toast.error('No accounts were created - check the messages below');
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  const reset = async (s: Row) => {
    if (!confirm(`Create a new temporary password for ${s.name}? They must change it when they sign in.`)) return;
    try {
      const r = await studentAdmin<{ password: string }>({ action: 'reset-password', company_id: company.id, user_id: s.user_id });
      setResults([{ name: s.name, email: s.email, password: r.password, status: 'created' }]);
      toast.success('New temporary password created');
    } catch (e) { toast.error((e as Error).message); }
  };
  const remove = async (s: Row) => {
    if (!confirm(`Remove ${s.name} from your class? Their account stays, but they leave your list.`)) return;
    const { error } = await supabase.from('company_members').delete().eq('company_id', company.id).eq('user_id', s.user_id).eq('role', 'student');
    if (error) toast.error(error.message); else load();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-4 flex flex-wrap items-center gap-3 w-fit"><span className="text-sm text-muted-foreground">Class join code</span><code className="text-xl font-bold tracking-widest">{code}</code>
        <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(code); toast.success('Copied'); }}><Copy className="w-4 h-4" /></Button>
        <span className="text-xs text-muted-foreground">Students who already have an account can join with this code at /auth?mode=student</span></div>

      <div className="rounded-2xl border bg-card p-5 space-y-3">
        <h3 className="text-lg">Add students</h3>
        <p className="text-sm text-muted-foreground">Type one student per line as <b>Full name, email</b>. The system creates each login with a temporary password. Students must choose a new password the first time they sign in.</p>
        <Textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Amina Ibrahim, amina@example.com\nAli Omar, ali@example.com'} />
        <Button disabled={busy} onClick={create}>{busy ? 'Creating…' : 'Create student accounts'}</Button>
      </div>

      {results.length > 0 && (
        <div className="rounded-2xl border-2 border-primary/40 bg-card p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div><h3 className="text-lg">Login details</h3><p className="text-xs text-destructive">Temporary passwords are shown only now. Copy or print them before you leave this page.</p></div>
            {created.length > 0 && <div className="flex gap-2"><Button size="sm" variant="outline" onClick={copyAll}><Copy className="w-4 h-4 mr-1" /> Copy all</Button><Button size="sm" onClick={() => slips(created)}><Printer className="w-4 h-4 mr-1" /> Print login slips</Button></div>}
          </div>
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-xs text-muted-foreground text-left"><tr><th className="py-1">Student</th><th>Email</th><th>Temporary password</th><th>Status</th></tr></thead>
            <tbody>{results.map((r, i) => <tr key={i} className="border-t"><td className="py-1.5">{r.name}</td><td>{r.email}</td><td className="font-mono">{r.password ?? '—'}</td>
              <td className={r.status === 'created' ? 'text-green-600' : 'text-destructive'}>{r.status === 'created' ? 'Created' : r.message}</td></tr>)}</tbody></table></div>
          <p className="text-xs text-muted-foreground">Students sign in at <b>{loginUrl}</b> with their email and temporary password.</p>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm"><thead className="bg-muted/60"><tr><th className="text-left p-3">Student</th>{LESSONS.map((l) => <th key={l.key} className="p-3 text-left">{l.title}</th>)}<th className="p-3" /></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.user_id} className="border-t"><td className="p-3"><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.email}</p></td>
          {LESSONS.map((l) => <td key={l.key} className="p-3">{l.key in r.scores ? `${r.scores[l.key]}%` : '—'}</td>)}
          <td className="p-3 whitespace-nowrap"><Button size="icon" variant="ghost" title="New temporary password" onClick={() => reset(r)}><KeyRound className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" title="Remove from class" onClick={() => remove(r)}><UserMinus className="w-4 h-4 text-destructive" /></Button></td></tr>)}
          {!rows.length && <tr><td className="p-3 text-muted-foreground" colSpan={LESSONS.length + 2}>No students yet.</td></tr>}</tbody></table></div>
    </div>
  );
};
export default Students;
