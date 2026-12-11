// Supabase Edge Function: student-admin
// Actions: create-students | reset-password | set-password
// The service_role key never leaves this server function.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; // no look-alike characters
const genPassword = (n = 10) => { const a = new Uint32Array(n); crypto.getRandomValues(a); return Array.from(a, (x) => CHARS[x % CHARS.length]).join(''); };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: { user } } = await caller.auth.getUser();
    if (!user) return json({ error: 'Not signed in' }, 401);
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const body = await req.json();

    // Any signed-in user may set THEIR OWN password; this also clears the "must change" flag.
    if (body.action === 'set-password') {
      const pw = String(body.password ?? '');
      if (pw.length < 8 || pw.length > 72) return json({ error: 'Password must be 8 to 72 characters' }, 400);
      const { error } = await admin.auth.admin.updateUserById(user.id, { password: pw, app_metadata: { ...user.app_metadata, must_change_password: false } });
      return error ? json({ error: error.message }, 400) : json({ ok: true });
    }

    // Everything below is for the owner/admin of one company.
    const cid = String(body.company_id ?? '');
    const { data: mem } = await caller.from('company_members').select('role').eq('company_id', cid).eq('user_id', user.id).maybeSingle();
    if (!mem || !['owner', 'admin'].includes(mem.role)) return json({ error: 'Only the company owner or admin can do this' }, 403);
    const { data: co } = await admin.from('companies').select('*').eq('id', cid).maybeSingle();
    if (!co) return json({ error: 'Company not found' }, 404);
    if (co.is_active === false) return json({ error: 'This company is suspended' }, 403);

    if (body.action === 'create-students') {
      const list = (Array.isArray(body.students) ? body.students : []).slice(0, 100);
      const results = [];
      for (const s of list) {
        const name = String(s?.name ?? '').trim().slice(0, 80);
        const email = String(s?.email ?? '').trim().toLowerCase();
        if (!name || !EMAIL.test(email)) { results.push({ name, email, status: 'error', message: 'Needs a name and a valid email' }); continue; }
        const password = genPassword();
        const { data, error } = await admin.auth.admin.createUser({
          email, password, email_confirm: true,
          user_metadata: { full_name: name },
          app_metadata: { must_change_password: true, created_by_company: cid },
        });
        if (error || !data.user) {
          const exists = /already|registered|exists/i.test(error?.message ?? '');
          results.push({ name, email, status: exists ? 'exists' : 'error', message: exists ? 'Already has an account - give this student your class join code' : error?.message });
          continue;
        }
        const { error: e2 } = await admin.from('company_members').insert({ company_id: cid, user_id: data.user.id, role: 'student' });
        results.push(e2 ? { name, email, status: 'error', message: e2.message } : { name, email, password, status: 'created' });
      }
      return json({ results });
    }

    if (body.action === 'reset-password') {
      const { data: t } = await admin.auth.admin.getUserById(String(body.user_id ?? ''));
      const target = t?.user;
      // Only accounts created from THIS company's dashboard can be reset (prevents taking over other accounts).
      if (!target || target.app_metadata?.created_by_company !== cid) return json({ error: 'You can only reset accounts created from this dashboard' }, 403);
      const { data: tm } = await admin.from('company_members').select('id').eq('company_id', cid).eq('user_id', target.id).eq('role', 'student').maybeSingle();
      if (!tm) return json({ error: 'Not a student of this company' }, 403);
      const password = genPassword();
      const { error } = await admin.auth.admin.updateUserById(target.id, { password, app_metadata: { ...target.app_metadata, must_change_password: true } });
      return error ? json({ error: error.message }, 400) : json({ password });
    }

    return json({ error: 'Unknown action' }, 400);
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
