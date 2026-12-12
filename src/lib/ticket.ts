export interface TicketSegment { airline: string; flightNo: string; from: string; to: string; date: string; dep: string; arr: string; cls: string }
export interface TicketData {
  passenger: string; paxType: 'ADT' | 'CNN' | 'INF'; pnr: string; ticketNo: string; segments: TicketSegment[];
  fare: number; tax: number; currency: string; notes?: string; training?: boolean; issuedAt: string; status?: string; hideFare?: boolean;
}
export interface TicketBrand { name: string; logo_url?: string | null; primary_color?: string; phone?: string | null; email?: string | null; address?: string | null; ticket_terms?: string | null }

const PAX = { ADT: 'Adult', CNN: 'Child', INF: 'Infant' } as const;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const money = (n: number, c: string) => `${esc(c)} ${Number(n).toFixed(2)}`;
const safeColor = (c?: string) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c! : '#2563eb');
const DEFAULT_TERMS = 'Ticket is non-transferable. Carry a valid passport or ID. Check-in closes 60 minutes before departure. Fare rules apply to changes and refunds.';

function one(t: TicketData, b: TicketBrand) {
  const color = safeColor(b.primary_color);
  const contact = [b.phone, b.email, b.address].filter(Boolean).map(esc).join(' &middot; ');
  return `<section class="page" style="--c:${color}">
  ${t.training ? '<div class="wm">TRAINING TICKET - NOT VALID FOR TRAVEL</div>' : ''}
  <header>${b.logo_url ? `<img src="${esc(b.logo_url)}" alt="">` : ''}<div><h1>${esc(b.name)}</h1><p>${contact}</p></div><div class="tag">E-TICKET<br><small>ITINERARY &amp; RECEIPT</small></div></header>
  <div class="grid">
    <div><label>Passenger</label><b>${esc(t.passenger)}</b><small>${PAX[t.paxType]}</small></div>
    <div><label>Booking reference (PNR)</label><b class="mono">${esc(t.pnr || '-')}</b></div>
    <div><label>Ticket number</label><b class="mono">${esc(t.ticketNo)}</b></div>
    <div><label>Issued</label><b>${esc(new Date(t.issuedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }))}</b>${t.status === 'void' ? '<small class="void">VOID</small>' : ''}</div>
  </div>
  <h2>Flight details</h2>
  <table><tr><th>Flight</th><th>From</th><th>To</th><th>Date</th><th>Departs</th><th>Arrives</th><th>Class</th></tr>
  ${t.segments.map((s) => `<tr><td>${esc(s.airline)} ${esc(s.flightNo)}</td><td>${esc(s.from)}</td><td>${esc(s.to)}</td><td>${esc(s.date)}</td><td>${esc(s.dep)}</td><td>${esc(s.arr)}</td><td>${esc(s.cls)}</td></tr>`).join('')}</table>
  ${t.hideFare ? '' : `<h2>Fare</h2>
  <table class="fare"><tr><td>Fare</td><td>${money(t.fare, t.currency)}</td></tr><tr><td>Taxes &amp; charges</td><td>${money(t.tax, t.currency)}</td></tr><tr class="tot"><td>Total</td><td>${money(t.fare + t.tax, t.currency)}</td></tr></table>`}
  ${t.notes ? `<p class="notes">${esc(t.notes)}</p>` : ''}
  <footer><p>${esc(b.ticket_terms || DEFAULT_TERMS)}</p><p>Issued by ${esc(b.name)}.</p></footer>
</section>`;
}

export function ticketsHtml(list: TicketData[], brand: TicketBrand) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Tickets</title><style>
  *{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#0f172a}
  .page{position:relative;width:190mm;margin:0 auto;padding:12mm 4mm;page-break-after:always;overflow:hidden}.page:last-child{page-break-after:auto}
  header{display:flex;align-items:center;gap:14px;border-bottom:4px solid var(--c);padding-bottom:12px}
  header img{height:56px;max-width:120px;object-fit:contain}header h1{margin:0;font-size:20px}header p{margin:3px 0 0;font-size:11px;color:#475569}
  .tag{margin-left:auto;text-align:right;background:var(--c);color:#fff;padding:8px 12px;border-radius:8px;font-weight:700;font-size:15px}.tag small{font-size:9px;font-weight:400;color:#dbeafe}
  .grid{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}.grid div{width:calc(50% - 5px);border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px}
  label{display:block;font-size:9px;text-transform:uppercase;color:#64748b;letter-spacing:.05em}b{font-size:14px}small{display:block;color:#64748b}.void{color:#dc2626;font-weight:700}
  .mono{font-family:Courier New,monospace;letter-spacing:.06em}h2{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--c);margin:16px 0 6px}
  table{width:100%;border-collapse:collapse;font-size:12px}th{background:#f1f5f9;text-align:left;font-size:10px;text-transform:uppercase}th,td{padding:7px 8px;border-bottom:1px solid #e2e8f0}
  .fare{width:60%;margin-left:auto}.fare td:last-child{text-align:right}.tot td{font-weight:700;font-size:14px;border-top:2px solid var(--c)}
  .notes{font-size:11px;background:#fff7ed;border-left:3px solid #f97316;padding:6px 8px}footer{margin-top:22px;border-top:1px dashed #94a3b8;padding-top:8px;font-size:10px;color:#475569}
  .wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;color:rgba(220,38,38,.14);transform:rotate(-30deg);text-align:center;pointer-events:none;padding:0 20mm}
  @page{size:A4;margin:8mm}</style></head><body>${list.map((t) => one(t, brand)).join('')}</body></html>`;
}

/** Prints through a hidden iframe (no pop-up blockers). In the print dialog choose "Save as PDF" to download. */
export function printTickets(list: TicketData[], brand: TicketBrand) {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  const d = f.contentDocument!;
  d.open(); d.write(ticketsHtml(list, brand)); d.close();
  setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => f.remove(), 3000); }, 500);
}
