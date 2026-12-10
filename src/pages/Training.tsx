import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Terminal, ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase';
import { useAuth } from '@/hooks/useAuth';
import { LESSONS, newState, run, buildTickets, State } from '@/lib/gds';
import { printTickets } from '@/lib/ticket';
import { PLATFORM_NAME } from '@/lib/brand';

const Training = () => {
  const { user, memberships } = useAuth();
  const [lessonIdx, setLessonIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  const [state, setState] = useState<State>(newState());
  const [lines, setLines] = useState<string[]>(['*** ' + PLATFORM_NAME + ' GDS TRAINING TERMINAL ***', 'TYPE HELP FOR COMMANDS. PICK A LESSON ON THE LEFT.']);
  const [input, setInput] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const end = useRef<HTMLDivElement>(null);
  const lesson = LESSONS[lessonIdx];

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [lines]);
  useEffect(() => {
    if (!user) return;
    supabase.from('training_progress').select('lesson_key, score').eq('user_id', user.id)
      .then(({ data }) => setDone(Object.fromEntries((data || []).map((r) => [r.lesson_key, r.score]))));
  }, [user]);

  const pick = (i: number) => { setLessonIdx(i); setStep(0); setErrors(0); setState(newState()); setLines([`LESSON ${LESSONS[i].title.toUpperCase()}`, LESSONS[i].goal.toUpperCase()]); };

  const printable = buildTickets(state);
  const printNow = () => {
    const co = memberships.find((m) => m.role === 'student')?.company;
    printTickets(printable, co ? { name: co.name, logo_url: co.logo_url, primary_color: co.primary_color, phone: co.phone, email: co.email, address: co.address } : { name: PLATFORM_NAME + ' Training Agency' });
  };

  const submit = async () => {
    const cmd = input.trim().toUpperCase();
    setInput(''); setHi(-1);
    if (!cmd) return;
    setHist((h) => [cmd, ...h]);
    if (cmd === 'CLEAR') return setLines([]);
    const r = run(cmd, state);
    setState(r.state);
    setLines((l) => [...l, '> ' + cmd, ...r.out]);
    if (!r.ok) return setErrors((e) => e + 1);
    if (step < lesson.steps.length && lesson.steps[step].test.test(cmd)) {
      const next = step + 1;
      setStep(next);
      if (next === lesson.steps.length) {
        const score = Math.max(0, 100 - errors * 10);
        setDone((d) => ({ ...d, [lesson.key]: score }));
        setLines((l) => [...l, '', `*** LESSON COMPLETE - SCORE ${score}% ***`]);
        if (user) await supabase.from('training_progress').upsert({ user_id: user.id, lesson_key: lesson.key, score, errors }, { onConflict: 'user_id,lesson_key' });
      }
    }
  };

  return (
    <div className="min-h-screen hero-bg text-white">
      <header className="container-custom flex items-center justify-between py-5">
        <Link to="/" className="flex items-center gap-2 text-white/80 hover:text-white"><ArrowLeft className="w-4 h-4" /> {PLATFORM_NAME}</Link>
        {!user && <Link to="/auth?mode=student"><Button size="sm" variant="secondary">Sign in to save progress</Button></Link>}
      </header>
      <div className="container-custom grid lg:grid-cols-[320px_1fr] gap-6 pb-10">
        <aside className="glass rounded-2xl p-4 space-y-4 h-fit">
          <h2 className="font-poppins font-semibold flex items-center gap-2"><Terminal className="w-5 h-5" /> Lessons</h2>
          <div className="space-y-2">
            {LESSONS.map((l, i) => (
              <button key={l.key} onClick={() => pick(i)} className={`w-full text-left rounded-xl px-3 py-2 text-sm transition ${i === lessonIdx ? 'bg-primary text-primary-foreground' : 'bg-white/5 hover:bg-white/10'}`}>
                <div className="flex justify-between"><span>{l.title}</span>{l.key in done && <span className="text-xs opacity-90">{done[l.key]}%</span>}</div>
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
          <p className="text-[11px] text-white/40">Educational simulator with generated schedules. Real GDS access needs a licence from Travelport/Amadeus/Sabre.</p>
        </aside>
        <main className="rounded-2xl bg-black/80 border border-green-500/30 shadow-[0_0_40px_rgba(34,197,94,0.15)] flex flex-col h-[70vh] font-mono text-sm text-green-400" onClick={() => document.getElementById('gds-in')?.focus()}>
          <div className="px-4 py-2 border-b border-green-500/20 text-xs text-green-300/70 flex items-center justify-between"><span>GDS TERMINAL</span>{printable.length > 0 && <Button size="sm" variant="secondary" className="h-7" onClick={printNow}><Printer className="w-3.5 h-3.5 mr-1" /> Print ticket{printable.length > 1 ? `s (${printable.length})` : ""}</Button>}<span>ERRORS {errors}</span></div>
          <div className="flex-1 overflow-auto p-4 whitespace-pre-wrap">
            {lines.map((l, i) => <div key={i} className={l.startsWith('>') ? 'text-white' : l.startsWith('!') ? 'text-red-400' : ''}>{l || '\u00A0'}</div>)}
            <div ref={end} />
          </div>
          <div className="flex items-center gap-2 border-t border-green-500/20 px-4 py-3">
            <span className="text-white">&gt;</span>
            <input id="gds-in" autoFocus autoComplete="off" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit();
                if (e.key === 'ArrowUp') { const n = Math.min(hi + 1, hist.length - 1); setHi(n); setInput(hist[n] ?? ''); }
                if (e.key === 'ArrowDown') { const n = Math.max(hi - 1, -1); setHi(n); setInput(n < 0 ? '' : hist[n]); }
              }}
              className="flex-1 bg-transparent outline-none text-white placeholder:text-green-700" placeholder="A15DECNBOMBA" />
          </div>
        </main>
      </div>
    </div>
  );
};
export default Training;
