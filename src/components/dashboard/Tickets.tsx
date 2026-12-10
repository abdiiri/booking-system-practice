import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Printer, Ban, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase';
import { useAuth, Company } from '@/hooks/useAuth';
import { printTickets, TicketData, TicketSegment } from '@/lib/ticket';

type Row = Record<string, any>;
const emptySeg = (): TicketSegment => ({ airline: '', flightNo: '', from: '', to: '', date: '', dep: '', arr: '', cls: '' });
const blank = () => ({ passenger_name: '', pax_type: 'ADT', pnr: '', ticket_no: `${new Date().toISOString().slice(2, 10).replace(/-/g, '')}${Math.floor(1000 + Math.random() * 9000)}`, fare: '', tax: '', currency: 'USD', notes: '', booking_id: '' });
const toData = (r: Row): TicketData => ({ passenger: r.passenger_name, paxType: r.pax_type, pnr: r.pnr || '', ticketNo: r.ticket_no, segments: r.segments || [], fare: +r.fare, tax: +r.tax, currency: r.currency, notes: r.notes || '', issuedAt: r.issued_at, status: r.status });

const Tickets = ({ company, isAdmin }: { company: Company; isAdmin: boolean }) => {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [bookings, setBookings] = useState<Row[]>([]);
  const [f, setF] = useState<ReturnType<typeof blank> | null>(null);
  const [segs, setSegs] = useState<TicketSegment[]>([emptySeg()]);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [t, b] = await Promise.all([
      supabase.from('tickets').select('*').eq('company_id', company.id).order('issued_at', { ascending: false }),
      supabase.from('bookings').select('id,name,destination').eq('company_id', company.id).order('created_at', { ascending: false }).limit(50),
    ]);
    setRows(t.data || []); setBookings(b.data || []);
  }, [company.id]);
  useEffect(() => { load(); }, [load]);

  const brand = { name: company.name, logo_url: company.logo_url, primary_color: company.primary_color, phone: company.phone, email: company.email, address: company.address, ticket_terms: (company as any).ticket_terms };
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f!, [k]: e.target.value });
  const setSeg = (i: number, k: keyof TicketSegment) => (e: React.ChangeEvent<HTMLInputElement>) => setSegs(segs.map((s, j) => (j === i ? { ...s, [k]: e.target.value } : s)));

  const pickBooking = (id: string) => {
    const b = bookings.find((x) => x.id === id);
    setF({ ...f!, booking_id: id, passenger_name: b?.name ? b.name.toUpperCase() : f!.passenger_name });
  };
  const save = async () => {
    if (!f!.passenger_name || !f!.ticket_no) return toast.error('Passenger name and ticket number are required');
    if (!segs[0].flightNo || !segs[0].from || !segs[0].to || !segs[0].date) return toast.error('Fill in the first flight (flight, from, to, date)');
    setSaving(true);
    const { error } = await supabase.from('tickets').insert({
      company_id: company.id, booking_id: f!.booking_id || null, passenger_name: f!.passenger_name, pax_type: f!.pax_type, pnr: f!.pnr || null, ticket_no: f!.ticket_no,
      segments: segs.filter((s) => s.flightNo), fare: +f!.fare || 0, tax: +f!.tax || 0, currency: f!.currency || 'USD', notes: f!.notes || null, issued_by: user!.id,
    });
    setSaving(false);
    if (error) return toast.error(error.code === '23505' ? 'That ticket number already exists' : error.message);
    toast.success('Ticket saved'); setF(null); setSegs([emptySeg()]); load();
  };
  const voidIt = async (id: string) => { if (confirm('Void this ticket?')) { await supabase.from('tickets').update({ status: 'void' }).eq('id', id); load(); } };
  const del = async (id: string) => { if (confirm('Delete this ticket record?')) { await supabase.from('tickets').delete().eq('id', id); load(); } };

  const inp = (k: string, label: string, type = 'text') => <div><label className="text-xs text-muted-foreground">{label}</label><Input type={type} value={(f as any)[k]} onChange={set(k)} /></div>;
  return (
    <div className="space-y-5">
      <Button onClick={() => setF(blank())}><Plus className="w-4 h-4 mr-1" /> Issue ticket</Button>
      {f && (
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <div><label className="text-xs text-muted-foreground">From a booking request (optional)</label>
            <select className="w-full border rounded-md bg-background px-2 py-2 text-sm" value={f.booking_id} onChange={(e) => pickBooking(e.target.value)}>
              <option value="">- none -</option>{bookings.map((b) => <option key={b.id} value={b.id}>{b.name} {b.destination ? `- ${b.destination}` : ''}</option>)}</select></div>
          <div className="grid md:grid-cols-3 gap-3">
            {inp('passenger_name', 'Passenger (SURNAME/FIRST NAME)')}
            <div><label className="text-xs text-muted-foreground">Passenger type</label><select className="w-full border rounded-md bg-background px-2 py-2 text-sm" value={f.pax_type} onChange={set('pax_type')}><option value="ADT">Adult</option><option value="CNN">Child</option><option value="INF">Infant</option></select></div>
            {inp('pnr', 'Booking reference (PNR)')}{inp('ticket_no', 'Ticket number')}{inp('fare', 'Fare', 'number')}{inp('tax', 'Taxes', 'number')}{inp('currency', 'Currency')}{inp('notes', 'Notes (optional)')}
          </div>
          {segs.map((s, i) => (
            <div key={i} className="grid grid-cols-2 md:grid-cols-8 gap-2 items-end">
              <div className="col-span-2"><label className="text-xs text-muted-foreground">Airline {i + 1}</label><Input value={s.airline} onChange={setSeg(i, 'airline')} placeholder="Kenya Airways (KQ)" /></div>
              {(['flightNo', 'from', 'to', 'date', 'dep', 'arr'] as const).map((k) => <div key={k}><label className="text-xs text-muted-foreground">{{ flightNo: 'Flight', from: 'From', to: 'To', date: 'Date', dep: 'Departs', arr: 'Arrives' }[k]}</label><Input value={s[k]} onChange={setSeg(i, k)} placeholder={k === 'date' ? '15DEC' : k === 'dep' || k === 'arr' ? '0534' : ''} /></div>)}
              <div className="md:col-span-8 flex gap-3 items-end"><div className="w-24"><label className="text-xs text-muted-foreground">Class</label><Input value={s.cls} onChange={setSeg(i, 'cls')} placeholder="M" /></div>
                {i > 0 && <Button size="sm" variant="ghost" onClick={() => setSegs(segs.filter((_, j) => j !== i))}>Remove flight</Button>}</div>
            </div>
          ))}
          {segs.length < 4 && <Button size="sm" variant="outline" onClick={() => setSegs([...segs, emptySeg()])}>+ Add another flight (return / connection)</Button>}
          <div className="flex gap-2"><Button disabled={saving} onClick={save}>Save ticket</Button><Button variant="ghost" onClick={() => setF(null)}>Cancel</Button></div>
        </div>
      )}
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border bg-card p-3 flex flex-wrap items-center gap-3 justify-between">
            <div className="text-sm"><p className="font-semibold">{r.passenger_name} <span className="text-xs font-normal text-muted-foreground">{r.pax_type}</span> {r.status === 'void' && <span className="text-xs text-destructive font-bold">VOID</span>}</p>
              <p className="text-muted-foreground font-mono text-xs">{r.ticket_no} - PNR {r.pnr || '-'} - {r.currency} {(+r.fare + +r.tax).toFixed(2)}</p></div>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" onClick={() => printTickets([toData(r)], brand)}><Printer className="w-4 h-4 mr-1" /> Print</Button>
              {r.status !== 'void' && <Button size="icon" variant="ghost" title="Void" onClick={() => voidIt(r.id)}><Ban className="w-4 h-4" /></Button>}
              {isAdmin && <Button size="icon" variant="ghost" title="Delete" onClick={() => del(r.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>}
            </div>
          </div>
        ))}
        {!rows.length && <p className="text-sm text-muted-foreground">No tickets issued yet.</p>}
      </div>
    </div>
  );
};
export default Tickets;
