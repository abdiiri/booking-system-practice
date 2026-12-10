// Galileo-style GDS training engine. Simplified, offline, educational: it teaches the
// *workflow* (availability -> sell -> PNR -> price -> end transaction), not live inventory.
import type { TicketData } from './ticket';
export const CITIES: Record<string, string> = {
  NBO: 'NAIROBI', MBA: 'MOMBASA', KIS: 'KISUMU', JRO: 'KILIMANJARO', MGQ: 'MOGADISHU', ADD: 'ADDIS ABABA',
  DXB: 'DUBAI', DOH: 'DOHA', IST: 'ISTANBUL', JED: 'JEDDAH', CAI: 'CAIRO', LHR: 'LONDON', CDG: 'PARIS', AMS: 'AMSTERDAM',
};
export const AIRLINES: Record<string, string> = {
  KQ: 'KENYA AIRWAYS', EK: 'EMIRATES', ET: 'ETHIOPIAN', TK: 'TURKISH', QR: 'QATAR AIRWAYS',
  KL: 'KLM', AF: 'AIR FRANCE', MS: 'EGYPTAIR', SV: 'SAUDIA',
};
const CLASS_MULT: Record<string, number> = { Y: 1, B: 0.9, M: 0.8, H: 0.7, K: 0.6, Q: 0.5 };

export interface Flight { line: number; al: string; no: number; org: string; dst: string; date: string; dep: string; arr: string; seats: Record<string, number>; base: number }
export interface Seg { flight: Flight; cls: string; pax: number }
export type PaxType = 'ADT' | 'CNN' | 'INF';
export interface Pax { text: string; type: PaxType }
export interface Hist { kind: 'I' | 'E'; text: string }
export interface State {
  avail: Flight[] | null; segs: Seg[]; names: Pax[]; phones: string[]; ticketing: string; rcvd: string; pnr: string | null;
  fare: { lines: string[]; total: number } | null; history: Hist[]; verified: boolean; docs: boolean;
  tickets: string[]; refunded: number | null; cancelled: boolean;
}
export const newState = (): State => ({ avail: null, segs: [], names: [], phones: [], ticketing: '', rcvd: '', pnr: null, fare: null, history: [], verified: false, docs: false, tickets: [], refunded: null, cancelled: false });

const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (m: number) => pad(Math.floor(m / 60) % 24) + pad(m % 60);

function makeFlights(org: string, dst: string, date: string): Flight[] {
  const h = hash(org + dst), keys = Object.keys(AIRLINES), dur = 70 + (h % 420);
  return Array.from({ length: 6 }, (_, i) => {
    const hh = hash(org + dst + date + i), dep = 5 * 60 + i * 190 + (hh % 40);
    const seats: Record<string, number> = {};
    Object.keys(CLASS_MULT).forEach((c, k) => (seats[c] = c === 'Y' ? (hh >>> k) % 10 : ((hh >>> k) % 6) + 4));
    return { line: i + 1, al: keys[(h + i * 3) % keys.length], no: 100 + ((h + i * 131) % 880), org, dst, date, dep: fmt(dep), arr: fmt(dep + dur), seats, base: Math.round(60 + dur * 0.42 + (hh % 30)) };
  });
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const validDate = (d: number, m: string) => d >= 1 && d <= 31 && MONTHS.includes(m);
const row = (f: Flight) => `${String(f.line).padStart(2)} ${f.al} ${String(f.no).padStart(4)} ${Object.entries(f.seats).map(([c, n]) => c + n).join(' ')}  ${f.org}${f.dst} ${f.dep} ${f.arr}`;
const segLine = (s: Seg, i: number, filed: boolean) => ` ${i + 1}. ${s.flight.al} ${s.flight.no} ${s.cls} ${s.flight.date} ${s.flight.org}${s.flight.dst} ${filed ? 'HK' : 'SS'}${s.pax} ${s.flight.dep} ${s.flight.arr}`;
const nameLine = (n: Pax, i: number) => `${i + 1}.${n.text}`;
const count = (st: State) => {
  const c = { ADT: 0, CNN: 0, INF: 0 };
  st.names.forEach((n) => c[n.type]++);
  return c;
};
const MULT: Record<PaxType, number> = { ADT: 1, CNN: 0.75, INF: 0.1 };

export const HELP = [
  'TRAINING COMMANDS (GALILEO-STYLE)  -  NO LIVE INVENTORY',
  '.CD NBO / .CE MOMBASA      DECODE / ENCODE CITY',
  'A15DECNBOMBA               AVAILABILITY (A + DATE + FROM + TO)',
  '03M1                       SELL (0 + SEATS + CLASS + LINE). SEATS = ADULTS + CHILDREN',
  'N.SMITH/JOHN MR            ADULT NAME',
  'N.SMITH/TOM MSTR*C08       CHILD NAME (*C + AGE)',
  'N.I/SMITH/BABY*I06         INFANT NAME (*I + AGE IN MONTHS). NO SEAT',
  'P.NBO254720092973  T.TAU/18DEC  R.AGENT      PHONE / TICKETING / RECEIVED FROM',
  'FQ  FARE QUOTE (ADT/CNN/INF)    X1  CANCEL SEGMENT    *R  DISPLAY PNR',
  'ER  FILE PNR -> SEGMENTS BECOME HK',
  'AFTER HK:  *HTI  *HTE  *FF  VR  DV  *NP  TKT  REFUND  XI (CANCEL PNR)  *SI',
  'I  IGNORE    CLEAR    HELP',
];

export function run(raw: string, prev: State): { out: string[]; state: State; ok: boolean } {
  const cmd = raw.trim().toUpperCase();
  const s: State = { ...prev, segs: [...prev.segs], names: [...prev.names], phones: [...prev.phones], history: [...prev.history], tickets: [...prev.tickets] };
  const err = (m: string) => ({ out: ['! ' + m], state: prev, ok: false });
  const done = (out: string[]) => ({ out, state: s, ok: true });
  const filed = !!s.pnr;
  let m: RegExpExecArray | null;
  if (!cmd) return { out: [], state: prev, ok: true };
  if (cmd === 'HELP') return { out: HELP, state: prev, ok: true };
  if ((m = /^\.CD\s*([A-Z]{3})$/.exec(cmd))) return CITIES[m[1]] ? { out: [`${m[1]} - ${CITIES[m[1]]}`], state: prev, ok: true } : err('NO CITY FOUND');
  if ((m = /^\.CE\s*([A-Z ]+)$/.exec(cmd))) {
    const hit = Object.entries(CITIES).find(([, n]) => n === m![1].trim());
    return hit ? { out: [`${hit[1]} - ${hit[0]}`], state: prev, ok: true } : err('NO CITY FOUND');
  }
  if ((m = /^A(\d{1,2})([A-Z]{3})([A-Z]{3})([A-Z]{3})$/.exec(cmd))) {
    const [, d, mo, o, x] = m;
    if (!validDate(+d, mo)) return err('INVALID DATE');
    if (!CITIES[o] || !CITIES[x]) return err('INVALID CITY CODE - USE .CE');
    if (o === x) return err('ORIGIN AND DESTINATION SAME');
    const date = pad(+d) + mo, fl = makeFlights(o, x, date);
    s.avail = fl;
    return done([`${date} ${CITIES[o]} - ${CITIES[x]}`, ...fl.map(row)]);
  }
  if ((m = /^0(\d)([A-Z])(\d)$/.exec(cmd))) {
    if (filed) return err('PNR ALREADY FILED - USE I TO START A NEW ONE');
    if (!s.avail) return err('NO AVAILABILITY DISPLAYED');
    const pax = +m[1], f = s.avail[+m[3] - 1];
    if (!f) return err('INVALID LINE NUMBER');
    if (!(m[2] in f.seats)) return err('INVALID CLASS');
    if (pax < 1 || f.seats[m[2]] < pax) return err(`CLASS ${m[2]} NOT AVAILABLE - ${f.seats[m[2]]} SEATS`);
    s.segs.push({ flight: f, cls: m[2], pax }); s.fare = null;
    s.history.push({ kind: 'I', text: `SELL ${f.al}${f.no} ${m[2]} ${f.date} ${f.org}${f.dst} ${pax}PAX` });
    return done([segLine(s.segs[s.segs.length - 1], s.segs.length - 1, false)]);
  }
  if ((m = /^N\.I\/([A-Z' -]+)\/([A-Z' -]+?)\*I(\d{1,2})$/.exec(cmd))) {
    if (+m[3] > 23) return err('INFANT MUST BE UNDER 24 MONTHS');
    s.names.push({ text: `I/${m[1].trim()}/${m[2].trim()}*I${pad(+m[3])}`, type: 'INF' }); s.fare = null;
    return done([nameLine(s.names[s.names.length - 1], s.names.length - 1) + '  (INFANT - NO SEAT)']);
  }
  if ((m = /^N\.([A-Z' -]+)\/([A-Z' -]+?)\s?(MSTR|MISS)?\*C(\d{1,2})$/.exec(cmd))) {
    if (+m[4] < 2 || +m[4] > 11) return err('CHILD AGE MUST BE 2-11');
    s.names.push({ text: `${m[1].trim()}/${m[2].trim()}${m[3] ? ' ' + m[3] : ''}*C${pad(+m[4])}`, type: 'CNN' }); s.fare = null;
    return done([nameLine(s.names[s.names.length - 1], s.names.length - 1) + '  (CHILD)']);
  }
  if ((m = /^N\.([A-Z' -]+)\/([A-Z' -]+?)\s?(MR|MRS|MS|MISS|MSTR)?$/.exec(cmd))) {
    s.names.push({ text: `${m[1].trim()}/${m[2].trim()}${m[3] ? ' ' + m[3] : ''}`, type: 'ADT' }); s.fare = null;
    return done([nameLine(s.names[s.names.length - 1], s.names.length - 1) + '  (ADULT)']);
  }
  if ((m = /^P\.([A-Z]{3})\/?([\d-]{7,})(-[A-Z])?$/.exec(cmd))) { s.phones.push(`${m[1]} ${m[2]}`); return done([`P.${s.phones[s.phones.length - 1]}`]); }
  if ((m = /^T\.(TAU)\/(\d{1,2}[A-Z]{3})$/.exec(cmd))) { s.ticketing = `TAU/${m[2]}`; return done([`T.${s.ticketing}`]); }
  if ((m = /^R\.([A-Z ]+)$/.exec(cmd))) { s.rcvd = m[1]; return done([`R.${s.rcvd}`]); }
  if (cmd === 'FQ') {
    if (!s.segs.length) return err('NEED ITINERARY');
    const c = count(s);
    if (!s.names.length) c.ADT = s.segs[0].pax;
    const base = s.segs.reduce((a, g) => a + g.flight.base * CLASS_MULT[g.cls], 0);
    let total = 0;
    const lines = (['ADT', 'CNN', 'INF'] as PaxType[]).filter((t) => c[t]).map((t) => {
      const fare = base * MULT[t], tax = t === 'INF' ? 0 : fare * 0.18, sub = (fare + tax) * c[t];
      total += sub;
      return `${t} x${c[t]}  FARE ${fare.toFixed(2)}  TAX ${tax.toFixed(2)}  = USD ${sub.toFixed(2)}`;
    });
    s.fare = { lines, total };
    return done(['FARE QUOTE', ...s.segs.map((g, i) => segLine(g, i, filed)), ...lines, `TOTAL USD ${total.toFixed(2)}`]);
  }
  if ((m = /^X(\d)$/.exec(cmd))) {
    if (filed) return err('PNR FILED - USE XI (CANCEL PNR)');
    if (!s.segs[+m[1] - 1]) return err('INVALID SEGMENT');
    s.segs.splice(+m[1] - 1, 1); s.fare = null;
    s.history.push({ kind: 'I', text: `CANCEL SEGMENT ${m[1]}` });
    return done(['SEGMENT CANCELLED', ...s.segs.map((g, i) => segLine(g, i, false))]);
  }
  if (cmd === '*R') {
    if (!s.segs.length && !s.names.length) return { out: ['PNR IS EMPTY'], state: prev, ok: true };
    return { out: [s.pnr ? `RECORD LOCATOR ${s.pnr}` : 'PNR NOT YET FILED', ...s.names.map(nameLine), ...s.segs.map((g, i) => segLine(g, i, filed)), ...s.phones.map((p) => `P.${p}`), s.ticketing && `T.${s.ticketing}`, s.rcvd && `R.${s.rcvd}`, ...s.tickets.map((t) => `TKT ${t}`)].filter(Boolean) as string[], state: prev, ok: true };
  }
  if (cmd === 'ER') {
    if (filed) return err('PNR ALREADY FILED');
    if (!s.segs.length) return err('NEED ITINERARY');
    if (!s.names.length) return err('NEED NAME');
    const c = count(s), seats = c.ADT + c.CNN;
    if (!c.ADT) return err('NEED AT LEAST ONE ADULT');
    if (c.INF > c.ADT) return err('ONE INFANT PER ADULT ONLY');
    if (seats !== s.segs[0].pax || s.segs.some((g) => g.pax !== seats)) return err(`SEATS SOLD (${s.segs[0].pax}) MUST EQUAL ADULTS+CHILDREN (${seats}) - INFANTS TAKE NO SEAT`);
    if (!s.phones.length) return err('NEED PHONE');
    if (!s.ticketing) return err('NEED TICKETING');
    if (!s.rcvd) return err('NEED RECEIVED FROM');
    s.pnr = hash(s.names.map((n) => n.text).join() + s.segs.map((x) => x.flight.no).join()).toString(36).toUpperCase().padStart(6, 'K').slice(0, 6);
    s.history.push({ kind: 'I', text: `PNR FILED ${s.pnr} - SEGMENTS HK` });
    return done([`PNR FILED - RECORD LOCATOR ${s.pnr}`, `ADT ${c.ADT}  CNN ${c.CNN}  INF ${c.INF}`, ...s.names.map(nameLine), ...s.segs.map((g, i) => segLine(g, i, true))]);
  }

  // ---- after HK -----------------------------------------------------------
  const post = ['*HTI', '*HTE', '*FF', 'VR', 'DV', '*NP', 'TKT', 'REFUND', 'XI', '*SI'];
  if (post.includes(cmd)) {
    if (!filed) return err('PNR NOT FILED - USE ER FIRST (SEGMENTS MUST BE HK)');
    const hist = (k: 'I' | 'E') => s.history.filter((h) => h.kind === k).map((h, i) => `${String(i + 1).padStart(2)}. ${h.text}`);
    if (cmd === '*HTI') return { out: ['PNR HISTORY - ITINERARY', ...hist('I')], state: prev, ok: true };
    if (cmd === '*HTE') return { out: ['PNR HISTORY - TICKETING ENTRIES', ...(hist('E').length ? hist('E') : ['NO TICKETING ENTRIES YET'])], state: prev, ok: true };
    if (cmd === '*FF') return s.fare ? { out: ['STORED FARE', ...s.fare.lines, `TOTAL USD ${s.fare.total.toFixed(2)}`], state: prev, ok: true } : err('NO FARE STORED - USE FQ');
    if (cmd === '*NP') {
      const c = count(s);
      return { out: ['PASSENGERS', ...s.names.map((n, i) => `${nameLine(n, i)}  ${n.type}`), `ADT ${c.ADT}  CNN ${c.CNN}  INF ${c.INF}`], state: prev, ok: true };
    }
    if (cmd === 'VR') {
      const chk: [string, boolean][] = [['ITINERARY HK', s.segs.length > 0], ['NAMES', s.names.length > 0], ['PHONE', s.phones.length > 0], ['TICKETING ARRANGEMENT', !!s.ticketing], ['RECEIVED FROM', !!s.rcvd], ['FARE STORED (FQ)', !!s.fare]];
      s.verified = chk.every(([, ok]) => ok);
      return done(['VERIFY PNR FOR TICKETING', ...chk.map(([l, ok]) => `${ok ? 'OK     ' : 'MISSING'} ${l}`), s.verified ? 'READY TO TICKET' : 'NOT READY - COMPLETE MISSING ITEMS']);
    }
    if (cmd === 'DV') { s.docs = true; return done([`DOCUMENTS VERIFIED FOR ${s.names.length} PASSENGER(S) - PASSPORT / ID MATCH NAMES`]); }
    if (cmd === 'TKT') {
      if (s.tickets.length) return err('ALREADY TICKETED');
      if (!s.verified) return err('RUN VR FIRST - PNR NOT VERIFIED');
      if (!s.docs) return err('RUN DV FIRST - DOCUMENTS NOT VERIFIED');
      s.tickets = s.names.map((n) => '706-' + String(hash(n.text + s.pnr)).padStart(10, '0').slice(0, 10));
      s.history.push({ kind: 'E', text: `TICKETS ISSUED (${s.tickets.length})` });
      return done(['TICKETS ISSUED', ...s.tickets.map((t, i) => `${t}  ${s.names[i].text}`)]);
    }
    if (cmd === 'REFUND') {
      if (!s.tickets.length) return err('NO TICKETS TO REFUND');
      if (s.refunded !== null) return err('ALREADY REFUNDED');
      const total = s.fare?.total ?? 0; s.refunded = +(total * 0.9).toFixed(2);
      s.history.push({ kind: 'E', text: `REFUND USD ${s.refunded.toFixed(2)}` });
      return done(['REFUND PROCESSED', `TICKET TOTAL USD ${total.toFixed(2)}`, 'PENALTY 10%', `REFUND DUE USD ${s.refunded.toFixed(2)}`]);
    }
    if (cmd === 'XI') {
      if (s.cancelled) return err('PNR ALREADY CANCELLED');
      if (s.tickets.length && s.refunded === null) return err('TICKETED - REFUND FIRST (USE REFUND)');
      s.cancelled = true; s.segs = [];
      s.history.push({ kind: 'E', text: 'ITINERARY CANCELLED' });
      return done(['ITINERARY CANCELLED - SEGMENTS XX']);
    }
    return { out: ['SERVICE INFORMATION', `RECORD LOCATOR ${s.pnr}`, `STATUS ${s.cancelled ? 'CANCELLED' : s.tickets.length ? 'TICKETED' : 'HK - NOT TICKETED'}`, `PASSENGERS ${s.names.length}`, ...(s.tickets.length ? s.tickets.map((t) => `TKT ${t}`) : []), s.refunded !== null ? `REFUNDED USD ${s.refunded.toFixed(2)}` : 'NO REFUND'], state: prev, ok: true };
  }
  if (cmd === 'I') return { out: ['IGNORED - PNR IN PROGRESS CLEARED'], state: newState(), ok: true };
  return err('INVALID ENTRY - TYPE HELP');
}

export interface Lesson { key: string; title: string; goal: string; steps: { hint: string; test: RegExp }[] }
const book = (route: string, sell: string) => [
  { hint: `Availability:  A15DEC${route}`, test: new RegExp(`^A\\d{1,2}[A-Z]{3}${route}$`) },
  { hint: `Sell:  ${sell}`, test: /^0\d[A-Z]\d$/ },
];
const fileSteps = [
  { hint: 'Name:  N.IBRAHIM/AMINA MS', test: /^N\./ },
  { hint: 'Phone:  P.NBO254720092973', test: /^P\./ },
  { hint: 'Ticketing:  T.TAU/18DEC', test: /^T\./ },
  { hint: 'Received from:  R.AGENT', test: /^R\./ },
  { hint: 'File it:  ER  (segments become HK)', test: /^ER$/ },
];
export const LESSONS: Lesson[] = [
  { key: 'codes', title: '1. City codes', goal: 'Encode and decode IATA city codes.', steps: [
    { hint: 'Decode a code:  .CD NBO', test: /^\.CD\s*[A-Z]{3}$/ },
    { hint: 'Encode a city:  .CE MOMBASA', test: /^\.CE\s*[A-Z ]+$/ } ] },
  { key: 'avail', title: '2. Availability & sell', goal: 'Check flights and sell seats.', steps: [
    { hint: 'Nairobi to Mombasa:  A15DECNBOMBA', test: /^A\d{1,2}[A-Z]{3}NBOMBA$/ },
    { hint: 'Sell 1 seat, class M, line 1:  01M1 (Y can be full - read the seats)', test: /^0\d[A-Z]\d$/ } ] },
  { key: 'pnr', title: '3. Build a PNR (1 adult)', goal: 'Create and file a complete booking record.', steps: [...book('NBODXB', '01M1'), ...fileSteps] },
  { key: 'multi', title: '4. Adult, child & infant', goal: 'Book a family: 2 adults + 1 child take seats, the infant does not.', steps: [
    ...book('NBOMBA', '03M1  (2 adults + 1 child = 3 seats)'),
    { hint: 'Adult 1:  N.OMAR/ALI MR', test: /^N\.OMAR\/ALI MR$/ },
    { hint: 'Adult 2:  N.OMAR/FATUMA MRS', test: /^N\.OMAR\/FATUMA MRS$/ },
    { hint: 'Child:  N.OMAR/YUSUF MSTR*C08', test: /\*C\d+$/ },
    { hint: 'Infant:  N.I/OMAR/AMAL*I06', test: /^N\.I\// },
    { hint: 'Phone:  P.NBO254720092973', test: /^P\./ },
    { hint: 'Ticketing:  T.TAU/18DEC', test: /^T\./ },
    { hint: 'Received from:  R.AGENT', test: /^R\./ },
    { hint: 'Fare quote (see ADT / CNN / INF):  FQ', test: /^FQ$/ },
    { hint: 'File it:  ER', test: /^ER$/ } ] },
  { key: 'price', title: '5. Price & change', goal: 'Quote fares, cancel a segment, review the PNR.', steps: [
    ...book('NBOADD', '02M1'),
    { hint: 'Fare quote:  FQ', test: /^FQ$/ },
    { hint: 'Cancel segment 1:  X1', test: /^X1$/ },
    { hint: 'Display the record:  *R', test: /^\*R$/ } ] },
  { key: 'issue', title: '6. Issue ticket after HK', goal: 'File a PNR, then work through the post-HK checks, issue, refund and cancel.', steps: [
    ...book('NBODXB', '01M1'),
    { hint: 'Name:  N.IBRAHIM/AMINA MS', test: /^N\./ },
    { hint: 'Phone:  P.NBO254720092973', test: /^P\./ },
    { hint: 'Ticketing:  T.TAU/18DEC', test: /^T\./ },
    { hint: 'Received from:  R.AGENT', test: /^R\./ },
    { hint: 'File it (HK):  ER', test: /^ER$/ },
    { hint: 'Quote the fare so it is stored:  FQ', test: /^FQ$/ },
    { hint: '1. Itinerary history:  *HTI', test: /^\*HTI$/ },
    { hint: '2. Ticketing history:  *HTE', test: /^\*HTE$/ },
    { hint: '3. Stored fare:  *FF', test: /^\*FF$/ },
    { hint: '4. Verify PNR:  VR', test: /^VR$/ },
    { hint: '5. Verify documents:  DV', test: /^DV$/ },
    { hint: '6. Passenger list:  *NP', test: /^\*NP$/ },
    { hint: 'Issue the ticket:  TKT', test: /^TKT$/ },
    { hint: '7. Refund:  REFUND', test: /^REFUND$/ },
    { hint: '8. Cancel the PNR:  XI', test: /^XI$/ },
    { hint: '9. Service information:  *SI', test: /^\*SI$/ } ] },
];

/** One ticket per passenger, built from the PNR in progress (only while ticketed and not refunded/cancelled). */
export function buildTickets(st: State): TicketData[] {
  if (!st.pnr || !st.tickets.length || !st.segs.length || st.refunded !== null || st.cancelled) return [];
  const base = st.segs.reduce((a, g) => a + g.flight.base * CLASS_MULT[g.cls], 0);
  return st.names.map((n, i) => {
    const fare = base * MULT[n.type], tax = n.type === 'INF' ? 0 : fare * 0.18;
    return {
      passenger: n.text.replace(/\*[CI]\d+$/, '').replace(/^I\//, '').trim(), paxType: n.type, pnr: st.pnr!, ticketNo: st.tickets[i], fare: +fare.toFixed(2), tax: +tax.toFixed(2), currency: 'USD',
      issuedAt: new Date().toISOString(), training: true,
      segments: st.segs.map((g) => ({ airline: `${AIRLINES[g.flight.al] ?? g.flight.al} (${g.flight.al})`, flightNo: String(g.flight.no), from: `${CITIES[g.flight.org]} (${g.flight.org})`, to: `${CITIES[g.flight.dst]} (${g.flight.dst})`, date: g.flight.date, dep: g.flight.dep, arr: g.flight.arr, cls: g.cls })),
    };
  });
}
