import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
<<<<<<< HEAD
import { CheckCircle2, Circle, Terminal, ArrowLeft, Printer, Eraser, UserCog, BadgeCheck, History } from 'lucide-react';
=======
import { CheckCircle2, Circle, Terminal, ArrowLeft, Eraser, Pencil, Share2, History, MoreHorizontal, Copy, XCircle } from 'lucide-react';
>>>>>>> 8cc3182 (committed)
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
<<<<<<< HEAD
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase';
import { useAuth } from '@/hooks/useAuth';
import { AREAS, Area, LESSONS, Out, Pnr, Session, buildTickets, issueByAgent, newSession, run, seedStore } from '@/lib/gds';
=======
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase';
import { useAuth } from '@/hooks/useAuth';
import { AREAS, Area, LESSONS, Out, Part, Pnr, Session, buildTickets, issueByAgent, newSession, pnrLines, run, seedStore } from '@/lib/gds';
>>>>>>> 8cc3182 (committed)
import { printTickets } from '@/lib/ticket';
import { PLATFORM_NAME } from '@/lib/brand';
import InstallButton from '@/components/InstallButton';

interface TLine { t: string; kind: 'in' | 'out' | 'err' | 'sys'; cols?: Part[] }
interface Area_ { session: Session; lines: TLine[]; hist: string[]; visited: boolean; n?: number }
type Areas = Record<Area, Area_>;

const WELCOME: TLine[] = [{ t: `*** ${PLATFORM_NAME} RESERVATION TRAINER ***`, kind: 'out' }, { t: 'TYPE HELP FOR COMMANDS. PICK A LESSON ON THE LEFT. A TO E ARE SEPARATE WORK AREAS.', kind: 'out' }];
const freshArea = (): Area_ => ({ session: newSession(), lines: WELCOME, hist: [], visited: false, n: 0 });
const freshAreas = (): Areas => Object.fromEntries(AREAS.map((a) => [a, freshArea()])) as Areas;

const COLOR: Record<string, string> = { b: 'text-[#4db3ff]', g: 'text-[#3ddc4a]', y: 'text-[#ffe066]', d: 'text-slate-400' };

/** One line of the PNR viewer: airline/flight in blue, HK green, SS amber (like the real screen). */
const PnrLine = ({ l }: { l: string }) => {
  const m = /^( ?\d+\. )(\w{2}) +(\d+) (\w) (\d{2}[A-Z]{3}) ([A-Z]{6}) (HK|SS)(\d) (\d{4}) (\d{4})$/.exec(l);
  if (m) return <div>{m[1]}<span className="text-[#1a73c8]">{m[2]} {m[3]}</span> {m[4]} {m[5]} <span className="text-[#1a73c8]">{m[6]}</span> <b className={m[7] === 'HK' ? 'text-emerald-600' : 'text-amber-600'}>{m[7]}{m[8]}</b> {m[9]} {m[10]}</div>;
  if (l.startsWith('RECORD LOCATOR')) return <div className="text-lg font-bold text-[#333] mb-2 tracking-wider">{l}</div>;
  if (l.startsWith('*FF') || l.startsWith('NP.') || l.startsWith('SI ') || l.startsWith('TKT') || l.startsWith('QUEUE') || l.startsWith('DIVIDED')) return <div className="text-[#333]">{l}</div>;
  return <div>{l || '\u00A0'}</div>;
};

interface TLine { t: string; kind: 'in' | 'out' | 'err' | 'sys'; sel?: Out['sel']; opt?: number }
interface Area_ { session: Session; lines: TLine[]; hist: string[]; visited: boolean }
type Areas = Record<Area, Area_>;

const WELCOME: TLine[] = [{ t: `*** ${PLATFORM_NAME} RESERVATION TRAINER ***`, kind: 'sys' }, { t: 'TYPE HELP FOR COMMANDS. PICK A LESSON ON THE LEFT. A TO E ARE SEPARATE WORK AREAS.', kind: 'sys' }];
const freshArea = (): Area_ => ({ session: newSession(), lines: WELCOME, hist: [], visited: false });
const freshAreas = (): Areas => Object.fromEntries(AREAS.map((a) => [a, freshArea()])) as Areas;

const Training = () => {
  const { user, memberships } = useAuth();
  const [areas, setAreas] = useState<Areas>(freshAreas);
  const [active, setActive] = useState<Area>('A');
  const [store, setStore] = useState<Record<string, Pnr>>(() => seedStore(new Date()));
  const [lessonIdx, setLessonIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  const [input, setInput] = useState('');
  const [hi, setHi] = useState(-1);
<<<<<<< HEAD
=======
  const [big, setBig] = useState(false);
>>>>>>> 8cc3182 (committed)
  const [ssr, setSsr] = useState<{ passport: string; mobile: string; email: string } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);
  const lesson = LESSONS[lessonIdx];
  const cur = areas[active];
  const pnr = cur.session.pnr;
  const lsKey = `skydesk.training.v2.${user?.id ?? 'guest'}`;

  /* restore / save the work areas so a refresh does not lose a booking */
  useEffect(() => {
    loaded.current = false;
    try {
      const raw = localStorage.getItem(lsKey);
      if (raw) { const d = JSON.parse(raw); if (d.areas) setAreas(d.areas); if (d.store) setStore({ ...seedStore(new Date()), ...d.store }); if (d.active) setActive(d.active); }
    } catch { /* ignore */ }
    loaded.current = true;
  }, [lsKey]);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      const trimmed = Object.fromEntries(AREAS.map((a) => [a, { ...areas[a], lines: areas[a].lines.slice(-250) }]));
      localStorage.setItem(lsKey, JSON.stringify({ areas: trimmed, store, active }));
    } catch { /* storage full or blocked */ }
  }, [areas, store, active, lsKey]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [cur.lines, active]);
  useEffect(() => {
    if (!user) return;
    supabase.from('training_progress').select('lesson_key, score').eq('user_id', user.id)
      .then(({ data }) => setDone(Object.fromEntries((data || []).map((r) => [r.lesson_key, r.score]))));
  }, [user]);

  const patch = useCallback((a: Area, f: (x: Area_) => Area_) => setAreas((all) => ({ ...all, [a]: f(all[a]) })), []);

  /* lesson progress: a command only counts when the trainer accepted it */
  const progress = useCallback(async (cmd: string, ok: boolean) => {
    if (!ok) return setErrors((e) => e + 1);
    if (step < lesson.steps.length && lesson.steps[step].test.test(cmd)) {
      const next = step + 1; setStep(next);
      if (next === lesson.steps.length) {
        const score = Math.max(0, 100 - errors * 10);
        setDone((d) => ({ ...d, [lesson.key]: score }));
        patch(active, (x) => ({ ...x, lines: [...x.lines, { t: '', kind: 'out' }, { t: `*** LESSON COMPLETE - SCORE ${score}% ***`, kind: 'sys' }] }));
        if (user) await supabase.from('training_progress').upsert({ user_id: user.id, lesson_key: lesson.key, score, errors }, { onConflict: 'user_id,lesson_key' });
      }
    }
  }, [step, lesson, errors, active, patch, user]);

  const exec = useCallback((raw: string, extra?: Record<string, string>) => {
    const cmd = raw.trim().toUpperCase(); if (!cmd) return;
    if (cmd === 'CLEAR') return patch(active, (x) => ({ ...x, lines: [] }));
    const r = run(cmd, cur.session, { store, now: new Date() }, extra);
<<<<<<< HEAD
    const outLines: TLine[] = r.out.map((o) => ({ t: o.t, kind: r.ok ? 'out' : 'err', sel: o.sel, opt: o.opt }));
    patch(active, (x) => ({ ...x, session: r.ok ? r.session : x.session, hist: [cmd, ...x.hist].slice(0, 60), visited: true, lines: [...(r.clear ? [] : x.lines), { t: '> ' + cmd, kind: 'in' }, ...outLines] }));
=======
    const outLines: TLine[] = r.out.map((o: Out) => ({ t: o.t, kind: r.ok ? 'out' : 'err', cols: o.cols }));
    patch(active, (x) => ({ ...x, session: r.ok ? r.session : x.session, hist: [cmd, ...x.hist].slice(0, 60), visited: true, n: (x.n ?? 0) + 1, lines: [...(r.clear ? [] : x.lines), { t: '> ' + cmd, kind: 'in' }, ...outLines] }));
>>>>>>> 8cc3182 (committed)
    if (r.store !== store) setStore(r.store);
    progress(cmd, r.ok);
  }, [active, cur.session, store, patch, progress]);

  const pickLesson = (i: number) => {
    setLessonIdx(i); setStep(0); setErrors(0);
    setStore((s) => ({ ...s, ...seedStore(new Date()) }));          // fresh practice records TRAIN1-TRAIN4
<<<<<<< HEAD
    patch(active, (x) => ({ ...x, session: newSession(), visited: true, lines: [{ t: `LESSON ${LESSONS[i].title.toUpperCase()}`, kind: 'sys' }, { t: LESSONS[i].goal.toUpperCase(), kind: 'sys' }] }));
=======
    patch(active, (x) => ({ ...x, session: newSession(), visited: true, lines: [{ t: `LESSON ${LESSONS[i].title.toUpperCase()}`, kind: 'out' }, { t: LESSONS[i].goal.toUpperCase(), kind: 'out' }] }));
>>>>>>> 8cc3182 (committed)
  };

  /* the IATA agent's desk (training) and printing */
  const agentIssue = () => {
    const loc = pnr.locator; if (!loc) return;
    const r = issueByAgent(store, loc, new Date());
    if (r.ok) setStore(r.store);
    patch(active, (x) => ({ ...x, lines: [...x.lines, ...r.msg.map((t) => ({ t: '*** ' + t, kind: (r.ok ? 'sys' : 'err') as TLine['kind'] }))] }));
    progress('IATA>ISSUE', r.ok);
  };
  const tickets = useMemo(() => buildTickets(pnr), [pnr]);
  const share = () => {
    const co = memberships.find((m) => m.role === 'student')?.company;
    printTickets(tickets, co ? { name: co.name, logo_url: co.logo_url, primary_color: co.primary_color, phone: co.phone, email: co.email, address: co.address } : { name: PLATFORM_NAME + ' Training Agency' });
    progress('SHARE>PRINT', true);
  };
  const recent = useMemo(() => Object.values(store).filter((r) => r.locator && !r.cancelled).sort((a, b) => b.savedAt - a.savedAt).slice(0, 8), [store]);
  const queuedInStore = pnr.locator ? !!store[pnr.locator]?.queue && !store[pnr.locator]?.tickets.length : false;

  const tabClass = (a: Area) => {
    const x = areas[a], booking = x.session.pnr.segs.length > 0 || x.session.pnr.names.length > 0 || !!x.session.pnr.locator;
<<<<<<< HEAD
    return `relative px-5 py-2 rounded-t-lg text-sm font-semibold transition ${a === active ? 'bg-slate-200 text-slate-900' : 'text-white/80 hover:bg-white/10'} ${booking ? 'border-b-4 border-orange-400' : x.visited ? 'border-b-4 border-blue-400' : 'border-b-4 border-transparent'}`;
=======
    return `px-4 py-1.5 text-sm font-semibold transition rounded-t-md border-b-4 ${a === active ? 'bg-[#e4e4e4] text-slate-800' : 'text-white/80 hover:bg-white/10'} ${booking ? 'border-orange-400' : x.visited ? 'border-blue-400' : 'border-transparent'}`;
>>>>>>> 8cc3182 (committed)
  };

  return (
    <div className="min-h-screen hero-bg text-white">
      <header className="container-custom flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2 text-white/80 hover:text-white"><ArrowLeft className="w-4 h-4" /> {PLATFORM_NAME}</Link>
        <div className="flex items-center gap-2"><InstallButton />{!user && <Link to="/auth?mode=student"><Button size="sm" variant="secondary">Sign in to save progress</Button></Link>}</div>
      </header>
      <div className="container-custom grid lg:grid-cols-[270px_1fr] gap-4 pb-8">
        {/* lessons */}
        <aside className="glass rounded-2xl p-4 space-y-3 h-fit lg:sticky lg:top-4 max-h-[92vh] overflow-auto">
          <h2 className="font-poppins font-semibold flex items-center gap-2"><Terminal className="w-5 h-5" /> Level one</h2>
          <div className="space-y-1.5">
            {LESSONS.map((l, i) => (
              <button key={l.key} onClick={() => pickLesson(i)} className={`w-full text-left rounded-xl px-3 py-2 text-sm transition ${i === lessonIdx ? 'bg-primary text-primary-foreground' : 'bg-white/5 hover:bg-white/10'}`}>
                <div className="flex justify-between gap-2"><span>{l.title}</span>{l.key in done && <span className="text-xs opacity-90">{done[l.key]}%</span>}</div>
              </button>
            ))}
          </div>
          <div className="border-t border-white/10 pt-3 space-y-2">
            <p className="text-xs text-white/60">{lesson.goal}</p>
            {lesson.steps.map((s, i) => (
              <div key={i} className={`flex gap-2 text-sm ${i < step ? 'text-green-300' : i === step ? 'text-white' : 'text-white/40'}`}>
                {i < step ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <Circle className="w-4 h-4 mt-0.5 shrink-0" />}<span>{s.hint}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-white/40">Educational simulator. Airlines, flights and fares are invented for practice and are not connected to any airline or reservation provider. Errors this lesson: {errors}.</p>
        </aside>

        {/* work areas */}
        <main className="min-w-0">
<<<<<<< HEAD
          <div className="flex items-end gap-1 mb-0 px-1">
            {AREAS.map((a) => <button key={a} onClick={() => { setActive(a); patch(a, (x) => ({ ...x, visited: true })); }} className={tabClass(a)}>{a}</button>)}
            <span className="ml-3 pb-2 text-[11px] text-white/50 hidden md:block">Gray = you are here · Orange = active booking · Blue = visited</span>
          </div>
          <div className="grid xl:grid-cols-2 gap-3 bg-slate-200 rounded-b-xl rounded-tr-xl p-3 text-slate-900">
            {/* terminal viewer */}
            <section className="rounded-xl overflow-hidden flex flex-col h-[70vh] bg-[#3b3f57] text-slate-100 font-mono text-[13px]" onClick={() => document.getElementById('gds-in')?.focus()}>
              <div className="px-3 py-1.5 text-[11px] bg-black/25 flex items-center justify-between gap-2"><span>TERMINAL VIEWER · AREA {active}</span>
                <button className="flex items-center gap-1 hover:text-white" onClick={() => patch(active, (x) => ({ ...x, lines: [] }))} title="Clear the window (Ctrl+W in the real terminal)"><Eraser className="w-3.5 h-3.5" /> Clear</button></div>
              <div className="flex-1 overflow-auto p-3 whitespace-pre-wrap">
                {cur.lines.map((l, i) => l.sel ? (
                  <div key={i}>{l.sel.before}{l.sel.classes.map(([c, n]) => (
                    <button key={c} disabled={n === 0} title={n ? `Select a seat: 01${c}${l.sel!.line}` : 'No seats'} onClick={(e) => { e.stopPropagation(); exec(`01${c}${l.sel!.line}`); }}
                      className={`px-0.5 mr-1 rounded ${n ? 'text-yellow-200 hover:bg-yellow-300/30 underline decoration-dotted' : 'text-slate-400'}`}>{c}{n}</button>))}{l.sel.after}</div>
                ) : l.opt ? (
                  <div key={i} onClick={(e) => { e.stopPropagation(); exec('S' + l.opt); }} className="cursor-pointer hover:bg-yellow-300/20 rounded" title={`Select fare line ${l.opt}`}>{l.t}</div>
                ) : <div key={i} className={l.kind === 'in' ? 'text-white font-semibold' : l.kind === 'err' ? 'text-red-300' : l.kind === 'sys' ? 'text-emerald-300' : ''}>{l.t || '\u00A0'}</div>)}
                <div ref={end} />
              </div>
              <div className="flex items-center gap-2 px-3 py-2 bg-black/25">
                <span className="text-white">&gt;</span>
                <input id="gds-in" autoFocus autoComplete="off" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value.toUpperCase())} placeholder="A20DECNBODXB*EK"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { exec(input); setInput(''); setHi(-1); }
                    if (e.key === 'ArrowUp') { const n = Math.min(hi + 1, cur.hist.length - 1); setHi(n); setInput(cur.hist[n] ?? ''); }
                    if (e.key === 'ArrowDown') { const n = Math.max(hi - 1, -1); setHi(n); setInput(n < 0 ? '' : cur.hist[n]); }
                    if (e.ctrlKey && e.key.toLowerCase() === 'w') { e.preventDefault(); patch(active, (x) => ({ ...x, lines: [] })); }
                  }}
                  className="flex-1 bg-transparent outline-none text-white placeholder:text-slate-500 caret-yellow-300" />
              </div>
            </section>

            {/* PNR viewer */}
            <section className="rounded-xl bg-white flex flex-col h-[70vh] overflow-hidden border border-slate-300">
              <div className="px-3 py-1.5 text-[11px] bg-slate-100 border-b flex items-center justify-between text-slate-600"><span>PNR VIEWER · AREA {active}</span>
                <span className={`px-2 py-0.5 rounded-full font-semibold ${pnr.cancelled ? 'bg-red-100 text-red-700' : pnr.tickets.length ? 'bg-emerald-100 text-emerald-700' : pnr.locator ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'}`}>
                  {pnr.cancelled ? 'CANCELLED' : pnr.tickets.length ? 'TICKETED' : pnr.locator ? 'HK · FILED' : pnr.segs.length || pnr.names.length ? 'IN PROGRESS' : 'EMPTY'}</span></div>
              <div className="flex-1 overflow-auto p-3 text-sm space-y-3">
                {!pnr.segs.length && !pnr.names.length && !pnr.locator && <p className="text-slate-400 text-center mt-10">No booking in this area.<br />Whatever you build in the terminal shows here.</p>}
                {pnr.locator && <div className="flex items-baseline justify-between"><div><p className="text-[10px] uppercase text-slate-500">Record locator</p><p className="text-2xl font-bold tracking-widest font-mono">{pnr.locator}</p></div>{pnr.queue && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">{pnr.queue}</span>}</div>}
                {pnr.dirty && <p className="text-xs bg-amber-50 border border-amber-300 text-amber-800 rounded px-2 py-1">Unsaved changes: R.YOURNAME then ER (IR ignores them).</p>}
                {pnr.names.length > 0 && <div><p className="text-[10px] uppercase text-slate-500 mb-1">Passengers</p>{pnr.names.map((n, i) => (
                  <div key={i} className="flex justify-between border-b py-1"><span className="font-mono">{i + 1}. {n.text}</span><span className={`text-[10px] px-1.5 rounded ${n.type === 'ADT' ? 'bg-slate-100' : n.type === 'CNN' ? 'bg-sky-100 text-sky-700' : 'bg-pink-100 text-pink-700'}`}>{n.type === 'ADT' ? 'ADULT' : n.type === 'CNN' ? 'CHILD' : 'INFANT · no seat'}</span></div>))}</div>}
                {pnr.segs.length > 0 && <div><p className="text-[10px] uppercase text-slate-500 mb-1">Itinerary</p>
                  <table className="w-full text-xs font-mono"><tbody>{pnr.segs.map((g, i) => (
                    <tr key={i} className="border-b"><td className="py-1">{i + 1}</td><td>{g.al}{g.no}</td><td>{g.cls}</td><td>{g.date}</td><td>{g.org}{g.dst}</td><td className={g.hk ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>{g.hk ? 'HK' : 'SS'}{g.pax}</td><td>{g.dep}-{g.arr}</td></tr>))}</tbody></table></div>}
                {(pnr.phones.length > 0 || pnr.ticketing || pnr.rcvd) && <div className="text-xs font-mono space-y-0.5">{pnr.phones.map((x, i) => <p key={i}>P.{x}</p>)}{pnr.ticketing && <p>T.{pnr.ticketing}</p>}{pnr.rcvd && <p>R.{pnr.rcvd}</p>}</div>}
                {pnr.filedFares.length > 0 && <div><p className="text-[10px] uppercase text-slate-500 mb-1">Filed fare (*FF)</p>{pnr.filedFares.map((f, i) => (
                  <p key={i} className="text-xs font-mono flex justify-between"><span>{f.label} segs {f.segs.join('.')}</span><span><b className={f.status === 'G' ? 'text-emerald-600' : 'text-red-600'}>{f.status}</b> USD {f.total.toFixed(2)}</span></p>))}</div>}
                {(pnr.np || pnr.si) && <div className="text-xs space-y-0.5">{pnr.np && <p><b>*NP</b> NP.VIEWTRIPITIN (fare hidden on the shared itinerary)</p>}{pnr.si && <p><b>*SI</b> {pnr.si.passport} · {pnr.si.mobile} · {pnr.si.email}</p>}</div>}
                {pnr.tickets.length > 0 && <div><p className="text-[10px] uppercase text-slate-500 mb-1">Tickets</p>{pnr.tickets.map((t, i) => <p key={i} className="text-xs font-mono">{t}  {pnr.names[i]?.text}</p>)}</div>}
                {(pnr.dividedFrom || pnr.dividedTo) && <p className="text-xs"><b>*DV</b> {pnr.dividedTo ? `divided to ${pnr.dividedTo}` : `divided from ${pnr.dividedFrom}`}</p>}
                <div><p className="text-[10px] uppercase text-slate-500 mb-1 flex items-center gap-1"><History className="w-3 h-3" /> Recent PNRs</p>
                  <div className="flex flex-wrap gap-1.5">{recent.map((r) => <button key={r.locator} onClick={() => exec('*' + r.locator)} className="text-xs font-mono px-2 py-1 rounded border hover:bg-slate-100" title={r.names.map((n) => n.text).join(' ; ')}>{r.locator} · {r.names[0]?.text.split('/')[0]}</button>)}{!recent.length && <span className="text-xs text-slate-400">None yet</span>}</div></div>
              </div>
              <div className="border-t bg-slate-50 p-2 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={!pnr.locator || pnr.cancelled} onClick={() => setSsr({ passport: '', mobile: '', email: '' })}><UserCog className="w-4 h-4 mr-1" /> PNR · Edit special service</Button>
                <Button size="sm" variant="outline" disabled={!queuedInStore} onClick={agentIssue}><BadgeCheck className="w-4 h-4 mr-1" /> IATA agent desk · issue</Button>
                <Button size="sm" disabled={!tickets.length} onClick={share}><Printer className="w-4 h-4 mr-1" /> Share / print{tickets.length > 1 ? ` (${tickets.length})` : ''}</Button>
              </div>
=======
          <div className="bg-[#3a3a3a] rounded-t-xl flex items-center justify-center gap-2 px-3 pt-2 relative">
            {AREAS.map((a) => <button key={a} onClick={() => { setActive(a); patch(a, (x) => ({ ...x, visited: true })); }} className={tabClass(a)}>{a}</button>)}
            <span className="absolute right-3 top-2 text-[10px] text-white/50 hidden lg:block">Gray = here · Orange = active booking · Blue = visited</span>
          </div>
          <div className="grid xl:grid-cols-2 rounded-b-xl overflow-hidden border border-black/30 bg-[#f2f2f2]">
            {/* PNR viewer (left) */}
            <section className="flex flex-col h-[72vh] bg-[#f2f2f2] text-[#555] border-r border-black/10">
              <div className="flex items-center h-9 bg-[#f8f8f8] border-b border-[#ddd] shrink-0">
                <span className="w-9 h-9 grid place-items-center bg-[#d8d8d8] text-[#777] text-xs font-semibold">{pnr.locator || pnr.segs.length || pnr.names.length ? 1 : 0}</span>
                <span className="px-3 text-xs font-semibold text-[#888] tracking-wide">PNR</span>
                <span className="text-[11px] text-[#aaa]">AREA {active}</span>
                <div className="ml-auto flex items-center gap-0.5 pr-1.5 text-[#8a8a8a]">
                  <button className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30" title="Edit special service (passport, mobile, email)" disabled={!pnr.locator || pnr.cancelled} onClick={() => setSsr({ passport: '', mobile: '', email: '' })}><Pencil className="w-4 h-4" /></button>
                  <button className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30" title="Share / print the ticket" disabled={!tickets.length} onClick={share}><Share2 className="w-4 h-4" /></button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><button className="p-1.5 rounded hover:bg-black/5" title="Recent PNRs"><History className="w-4 h-4" /></button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="font-mono text-xs">
                      <DropdownMenuLabel>Recent PNRs</DropdownMenuLabel>
                      {recent.map((r) => <DropdownMenuItem key={r.locator} onClick={() => exec('*' + r.locator)}>{r.locator} · {r.names.map((n) => n.text.split('/')[0]).filter((v, k, a) => a.indexOf(v) === k).join(', ')}</DropdownMenuItem>)}
                      {!recent.length && <DropdownMenuItem disabled>None yet</DropdownMenuItem>}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <button className={`px-1.5 py-1 rounded hover:bg-black/5 text-[11px] font-bold ${big ? 'text-slate-900' : ''}`} title="Bigger / smaller text" onClick={() => setBig((b) => !b)}>AA</button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><button className="p-1.5 rounded hover:bg-black/5" title="More"><MoreHorizontal className="w-4 h-4" /></button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>PNR viewer</DropdownMenuLabel>
                      <DropdownMenuItem disabled={!queuedInStore} onClick={agentIssue}>IATA agent desk · issue ticket</DropdownMenuItem>
                      <DropdownMenuItem disabled={!pnr.locator || pnr.cancelled} onClick={() => setSsr({ passport: '', mobile: '', email: '' })}>Edit special service</DropdownMenuItem>
                      <DropdownMenuItem disabled={!tickets.length} onClick={share}>Share / print</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => exec('I')}>Ignore this booking (I)</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className={`flex-1 overflow-auto p-4 font-mono whitespace-pre-wrap leading-relaxed ${big ? 'text-[15px]' : 'text-[13px]'}`}>
                {!pnr.segs.length && !pnr.names.length && !pnr.locator ? <p className="uppercase tracking-wide">NO B.F. TO DISPLAY - CREATE OR RETRIEVE FIRST</p> : (<>
                  {pnr.dirty && <p className="mb-3 text-amber-700 bg-amber-50 border border-amber-300 rounded px-2 py-1 text-xs font-sans">Unsaved changes: R.YOURNAME then ER (IR ignores them).</p>}
                  {pnrLines(pnr).map((l, i) => <PnrLine key={i} l={l} />)}
                  {pnr.locator && <p className="mt-4 text-[11px] text-[#999] font-sans">{pnr.cancelled ? 'CANCELLED' : pnr.tickets.length ? 'TICKETED' : 'HK · FILED'}{pnr.queue ? ` · ${pnr.queue}` : ''}</p>}
                </>)}
              </div>
            </section>

            {/* terminal viewer (right) */}
            <section className="flex flex-col h-[72vh] bg-[#4d4d4d] text-white font-mono text-[13px]" onClick={() => document.getElementById('gds-in')?.focus()}>
              <div className="flex items-center h-9 bg-[#cfe8f7] shrink-0">
                <span className="w-9 h-9 grid place-items-center bg-[#1e88e5] text-white text-sm font-bold">{cur.n ?? 0}</span>
                <span className="px-3 text-xs text-[#5f7f99] truncate flex-1">{cur.hist[0] ?? 'TERMINAL VIEWER'}</span>
                <div className="flex items-center gap-0.5 pr-1.5 text-[#6b8aa3]">
                  <button className="p-1.5 rounded hover:bg-black/5" title="Copy the screen" onClick={() => { navigator.clipboard.writeText(cur.lines.map((l) => l.t).join('\n')); toast.success('Copied'); }}><Copy className="w-4 h-4" /></button>
                  <button className="p-1.5 rounded hover:bg-black/5" title="Clear the window (Ctrl+W in the real terminal)" onClick={() => patch(active, (x) => ({ ...x, lines: [] }))}><XCircle className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex-1 overflow-auto px-3 py-2 whitespace-pre-wrap leading-[1.55]">
                {cur.lines.map((l, i) => l.cols ? (
                  <div key={i}>{l.cols.map((c, k) => c.act ? (
                    <button key={k} type="button" tabIndex={-1} title={c.tip} onMouseDown={(e) => e.preventDefault()} onClick={(e) => { e.stopPropagation(); exec(c.act!); document.getElementById('gds-in')?.focus(); }} className={`${COLOR[c.c ?? 'y']} hover:underline cursor-pointer`}>{c.t}</button>
                  ) : <span key={k} className={c.c ? COLOR[c.c] : ''}>{c.t}</span>)}</div>
                ) : <div key={i} className={l.kind === 'in' ? 'text-white' : l.kind === 'err' ? 'text-red-300' : l.kind === 'sys' ? 'text-emerald-300' : ''}>{l.t || '\u00A0'}</div>)}
                <div className="flex items-center"><span className="mr-1">&gt;</span><span className="break-all">{input}</span><span className="inline-block w-[0.62em] h-[1.15em] bg-[#f5e51f] ml-px animate-pulse" /></div>
                <div ref={end} />
              </div>
              <input id="gds-in" autoFocus autoComplete="off" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value.toUpperCase())} aria-label="Terminal entry"
                className="absolute opacity-0 w-px h-px pointer-events-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { exec(input); setInput(''); setHi(-1); }
                  if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(hi + 1, cur.hist.length - 1); setHi(n); setInput(cur.hist[n] ?? ''); }
                  if (e.key === 'ArrowDown') { e.preventDefault(); const n = Math.max(hi - 1, -1); setHi(n); setInput(n < 0 ? '' : cur.hist[n]); }
                  if (e.ctrlKey && e.key.toLowerCase() === 'w') { e.preventDefault(); patch(active, (x) => ({ ...x, lines: [] })); }
                }} />
>>>>>>> 8cc3182 (committed)
            </section>
          </div>
        </main>
      </div>

      <Dialog open={!!ssr} onOpenChange={(o) => !o && setSsr(null)}>
        <DialogContent className="text-foreground">
          <DialogHeader><DialogTitle>Edit special service (passport, mobile, email)</DialogTitle></DialogHeader>
          {ssr && <div className="space-y-3">
            {(['passport', 'mobile', 'email'] as const).map((k) => <div key={k} className="space-y-1"><Label className="capitalize">{k}</Label><Input value={ssr[k]} onChange={(e) => setSsr({ ...ssr, [k]: e.target.value })} /></div>)}
            <p className="text-xs text-muted-foreground">After saving, enter R.YOURNAME then ER to file it.</p>
            <Button className="w-full" onClick={() => { if (!ssr.passport || !ssr.mobile || !ssr.email) return toast.error('Fill in all three'); exec('PNR>SSR', ssr); setSsr(null); }}>Save to the PNR</Button>
          </div>}
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default Training;
