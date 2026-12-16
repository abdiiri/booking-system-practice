// GDS-style reservation training engine (Level One). Offline and educational: schedules and fares are generated.
// Command formats follow the course notes (Level One). It teaches the workflow, not live inventory.
import type { TicketData } from './ticket';

export const AREAS = ['A', 'B', 'C', 'D', 'E'] as const;
export type Area = (typeof AREAS)[number];

export const CITIES: Record<string, string> = {
  NBO: 'NAIROBI', MBA: 'MOMBASA', KIS: 'KISUMU', JRO: 'KILIMANJARO', DAR: 'DAR ES SALAAM', EBB: 'ENTEBBE', KGL: 'KIGALI', ADD: 'ADDIS ABABA',
  MGQ: 'MOGADISHU', DXB: 'DUBAI', AUH: 'ABU DHABI', DOH: 'DOHA', JED: 'JEDDAH', MCT: 'MUSCAT', CAI: 'CAIRO', IST: 'ISTANBUL',
  LON: 'LONDON', LHR: 'LONDON HEATHROW', CDG: 'PARIS', AMS: 'AMSTERDAM', ZRH: 'ZURICH', JNB: 'JOHANNESBURG', HEL: 'HELSINKI', MSP: 'MINNEAPOLIS',
  BOM: 'MUMBAI', BKK: 'BANGKOK', LOS: 'LAGOS', TYO: 'TOKYO', DEL: 'DELHI', NYC: 'NEW YORK',
};
const CITY_ALIAS: Record<string, string> = { MOGADHISHU: 'MGQ', MOGADISCIO: 'MGQ', HEATHROW: 'LHR', 'ABUDHABI': 'AUH' };
export const COUNTRIES: Record<string, string> = {
  KE: 'KENYA', UG: 'UGANDA', TZ: 'TANZANIA', RW: 'RWANDA', ET: 'ETHIOPIA', SO: 'SOMALIA', SD: 'SUDAN', LY: 'LIBYA', EG: 'EGYPT', AE: 'UNITED ARAB EMIRATES',
  QA: 'QATAR', SA: 'SAUDI ARABIA', OM: 'OMAN', TR: 'TURKEY', GB: 'UNITED KINGDOM', NL: 'NETHERLANDS', CH: 'SWITZERLAND', ZA: 'SOUTH AFRICA', FR: 'FRANCE',
  FI: 'FINLAND', US: 'UNITED STATES', IN: 'INDIA', TH: 'THAILAND', JP: 'JAPAN', NG: 'NIGERIA',
};
export const AIRLINES: Record<string, { name: string; hub: string; prefix: string }> = {
  KQ: { name: 'KENYA AIRWAYS', hub: 'NBO', prefix: '706' }, ET: { name: 'ETHIOPIAN', hub: 'ADD', prefix: '071' }, QR: { name: 'QATAR', hub: 'DOH', prefix: '157' },
  SV: { name: 'SAUDI ARABIAN', hub: 'JED', prefix: '065' }, BA: { name: 'BRITISH', hub: 'LON', prefix: '125' }, LX: { name: 'SWISS INT', hub: 'ZRH', prefix: '724' },
  SA: { name: 'SOUTH AFRICAN', hub: 'JNB', prefix: '083' }, TK: { name: 'TURKISH', hub: 'IST', prefix: '235' }, WB: { name: 'RWANDAIR', hub: 'KGL', prefix: '459' },
  EK: { name: 'EMIRATES', hub: 'DXB', prefix: '176' }, WY: { name: 'OMAN AIR', hub: 'MCT', prefix: '910' }, KL: { name: 'KLM ROYAL', hub: 'AMS', prefix: '074' },
  EY: { name: 'ETIHAD', hub: 'AUH', prefix: '607' }, MS: { name: 'EGYPTAIR', hub: 'CAI', prefix: '077' },
};
const grp = (c: string) => (c === 'LHR' ? 'LON' : c);
export const CLASS_MULT: Record<string, number> = { F: 5, J: 3, Y: 1, B: 0.9, M: 0.8, H: 0.7, K: 0.6, Q: 0.5 };
const CLASS_ORDER = ['F', 'J', 'Y', 'B', 'M', 'H', 'K', 'Q'];
const ECON_CHEAPEST_FIRST = ['Q', 'K', 'H', 'M', 'B', 'Y'];
const cabinOf = (c: string) => (c === 'F' ? 'F' : c === 'J' ? 'J' : 'Y');
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const PAXMULT = { ADT: 1, CNN: 0.75, INF: 0.1 } as const;

<<<<<<< HEAD
export interface Leg { al: string; no: number; org: string; dst: string; date: string; dep: string; arr: string; base: number }
=======
export interface Leg { al: string; no: number; org: string; dst: string; date: string; dep: string; arr: string; base: number; eq?: string }
>>>>>>> 8cc3182 (committed)
export interface Flight { line: number; legs: Leg[] }
export interface Avail { org: string; dst: string; date: string; al?: string; flights: Flight[] }
export interface Seg extends Leg { cls: string; pax: number; hk: boolean }
export type PaxType = 'ADT' | 'CNN' | 'INF';
export interface Pax { text: string; type: PaxType }
export interface FareQuote { key: string; label: string; segs: number[]; pax: number[]; lines: string[]; total: number; status: 'G' | 'X' }
export interface Hist { kind: 'I' | 'E'; text: string }
export interface Pnr {
  locator: string | null; segs: Seg[]; names: Pax[]; phones: string[]; ticketing: string; rcvd: string;
  fares: FareQuote[]; filedFares: FareQuote[]; np: boolean; si: { passport: string; mobile: string; email: string } | null;
  queue: string | null; tickets: string[]; issuedOn: string | null; history: Hist[]; dirty: boolean; confirm: 'cancel' | 'divide' | null;
  cancelled: boolean; split: Pnr | null; divPending: boolean; dividedFrom: string | null; dividedTo: string | null; savedAt: number;
}
export interface FsOption { line: number; al: string; cls: string; price: number; legs: Leg[] }
export interface PickItem { locator: string; label: string }
export interface Session { avail: Avail | null; page: number; options: FsOption[] | null; optionsPax: number; pick: PickItem[] | null; pnr: Pnr }
<<<<<<< HEAD
export interface SelRow { line: number; before: string; classes: [string, number][]; after: string }
export interface Out { t: string; err?: boolean; sel?: SelRow; opt?: number }
=======
export interface Part { t: string; c?: 'b' | 'g' | 'y' | 'd'; act?: string; tip?: string }
export interface Out { t: string; err?: boolean; cols?: Part[] }
>>>>>>> 8cc3182 (committed)
export interface Ctx { store: Record<string, Pnr>; now: Date }
export interface RunResult { out: Out[]; session: Session; ok: boolean; clear?: boolean; store: Record<string, Pnr> }

export const newPnr = (): Pnr => ({ locator: null, segs: [], names: [], phones: [], ticketing: '', rcvd: '', fares: [], filedFares: [], np: false, si: null, queue: null, tickets: [], issuedOn: null, history: [], dirty: false, confirm: null, cancelled: false, split: null, divPending: false, dividedFrom: null, dividedTo: null, savedAt: 0 });
export const newSession = (): Session => ({ avail: null, page: 0, options: null, optionsPax: 1, pick: null, pnr: newPnr() });

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const pad = (n: number) => String(n).padStart(2, '0');
const fmtT = (m: number) => pad(Math.floor(m / 60) % 24) + pad(m % 60);
const validDate = (d: number, m: string) => d >= 1 && d <= 31 && MONTHS.includes(m);
const normDate = (d: string, m: string) => pad(+d) + m;

/* ---------- schedules ---------- */
export function legSeats(l: Pick<Leg, 'al' | 'no' | 'org' | 'dst' | 'date'>): Record<string, number> {
  const hh = hash(`${l.al}${l.no}${l.org}${l.dst}${l.date}`), s: Record<string, number> = {};
  CLASS_ORDER.forEach((c, k) => { const x = hh >>> (k * 2); s[c] = c === 'F' ? x % 5 : c === 'J' ? x % 7 : c === 'Y' ? x % 10 : (x % 6) + 4; });
  return s;
}
function mkLeg(al: string, org: string, dst: string, date: string, idx: number, depAt?: number): { leg: Leg; dep: number; arr: number } {
  const hh = hash(al + org + dst + date + idx), dur = 60 + (hash(grp(org) + grp(dst)) % 420);
  const dep = depAt ?? 5 * 60 + idx * 150 + (hh % 50);
<<<<<<< HEAD
  return { leg: { al, no: 100 + ((hash(al + org + dst) + idx * 13) % 880), org, dst, date, dep: fmtT(dep), arr: fmtT(dep + dur), base: Math.round(60 + dur * 0.42 + (hh % 30)) }, dep, arr: dep + dur };
=======
  return { leg: { al, no: 100 + ((hash(al + org + dst) + idx * 13) % 880), org, dst, date, dep: fmtT(dep), arr: fmtT(dep + dur), base: Math.round(60 + dur * 0.42 + (hh % 30)), eq: EQUIP[hash(al + org + dst) % EQUIP.length] }, dep, arr: dep + dur };
>>>>>>> 8cc3182 (committed)
}
function itinerary(al: string, org: string, dst: string, date: string, idx: number): Leg[] {
  const hub = AIRLINES[al].hub;
  if (grp(org) === hub || grp(dst) === hub) return [mkLeg(al, org, dst, date, idx).leg];
  const a = mkLeg(al, org, hub, date, idx), b = mkLeg(al, hub, dst, date, idx, a.arr + 80 + (hash(al + org + dst) % 100));
  return [a.leg, b.leg];
}
<<<<<<< HEAD
=======
const EQUIP = ['738', '788', 'CR9', 'E90', '332', '77W', '320', 'DH4', '359'];
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const fareBasis = (cls: string, seed: string) => { const h = hash(seed); return `${cls}${LET[h % 24]}${LET[(h >> 5) % 24]}${LET[(h >> 10) % 24]}${(h % 9) + 1}${LET[(h >> 15) % 24]}`; };
const WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const weekday = (date: string, now: Date) => { const mi = MONTHS.indexOf(date.slice(2)); let d = new Date(now.getFullYear(), mi, +date.slice(0, 2)); if (d < new Date(now.getFullYear(), now.getMonth(), now.getDate())) d = new Date(now.getFullYear() + 1, mi, +date.slice(0, 2)); return WD[d.getDay()]; };
>>>>>>> 8cc3182 (committed)
const CONNECT_POOL = ['KQ', 'EK', 'QR', 'TK', 'ET', 'KL', 'SV', 'MS'];
function airlinesFor(org: string, dst: string, only?: string): string[] {
  if (only) return [only];
  const direct = Object.keys(AIRLINES).filter((c) => AIRLINES[c].hub === grp(org) || AIRLINES[c].hub === grp(dst));
  if (direct.length) return direct;
  const h = hash(org + dst); return [0, 1, 2].map((i) => CONNECT_POOL[(h + i * 3) % CONNECT_POOL.length]);
}
export function makeAvail(org: string, dst: string, date: string, al?: string): Avail {
  const als = airlinesFor(org, dst, al), per = als.length === 1 ? 8 : Math.ceil(12 / als.length), list: Leg[][] = [];
  als.forEach((a) => { for (let i = 0; i < per; i++) list.push(itinerary(a, org, dst, date, i)); });
  list.sort((x, y) => x[0].dep.localeCompare(y[0].dep));
  return { org, dst, date, al, flights: list.slice(0, 12).map((legs, i) => ({ line: i + 1, legs })) };
}

/* ---------- display helpers ---------- */
const segText = (s: Seg, i: number) => ` ${i + 1}. ${s.al} ${String(s.no).padStart(4)} ${s.cls} ${s.date} ${s.org}${s.dst} ${s.hk ? 'HK' : 'SS'}${s.pax} ${s.dep} ${s.arr}`;
function availRows(a: Avail, page: number): Out[] {
  const rows: Out[] = [{ t: `${a.date} ${CITIES[a.org] ?? a.org} - ${CITIES[a.dst] ?? a.dst}${a.al ? ' ON ' + a.al : ''}` }];
  a.flights.slice(page * 6, page * 6 + 6).forEach((f) => {
<<<<<<< HEAD
    const seats = legSeats(f.legs[0]), classes = CLASS_ORDER.map((c) => [c, seats[c]] as [string, number]);
    const l0 = f.legs[0], before = `${String(f.line).padStart(2)} ${l0.al} ${String(l0.no).padStart(4)} `, after = `  ${l0.org}${l0.dst} ${l0.dep} ${l0.arr}`;
    rows.push({ t: before + classes.map(([c, n]) => c + n).join(' ') + after, sel: { line: f.line, before, classes, after } });
    f.legs.slice(1).forEach((l) => rows.push({ t: `   ${l.al} ${String(l.no).padStart(4)} ${' '.repeat(26)}  ${l.org}${l.dst} ${l.dep} ${l.arr}` }));
  });
  if (a.flights.length > 6) rows.push({ t: `PAGE ${page + 1}/${Math.ceil(a.flights.length / 6)}  -  MD FOR NEXT PAGE, MU FOR PREVIOUS` });
=======
    const seats = legSeats(f.legs[0]), l0 = f.legs[0];
    const cls = CLASS_ORDER.map((c) => `${c}${seats[c]}`).join(' ');
    rows.push({
      t: `${String(f.line).padStart(2)} ${l0.al} ${String(l0.no).padStart(4)} ${cls}  ${l0.org} ${l0.dst} ${l0.dep} ${l0.arr} ${l0.eq ?? ''}`,
      cols: [{ t: `${String(f.line).padStart(2)} ` }, { t: l0.al, c: 'b' }, { t: ' ' }, { t: String(l0.no).padStart(4), c: 'b' }, { t: ' ' },
        ...CLASS_ORDER.flatMap((c) => [{ t: `${c}${seats[c]}`, c: (seats[c] ? 'y' : 'd') as Part['c'], act: seats[c] ? `01${c}${f.line}` : undefined, tip: seats[c] ? `Select a seat: 01${c}${f.line}` : 'No seats' }, { t: ' ' }]),
        { t: ' ' }, { t: `${l0.org} ${l0.dst}`, c: 'b' }, { t: ` ${l0.dep} ${l0.arr} ${l0.eq ?? ''}` }],
    });
    f.legs.slice(1).forEach((l) => rows.push({ t: `   ${l.al} ${String(l.no).padStart(4)}  ${l.org} ${l.dst} ${l.dep} ${l.arr} ${l.eq ?? ''}`, cols: [{ t: '   ' }, { t: l.al, c: 'b' }, { t: ' ' }, { t: String(l.no).padStart(4), c: 'b' }, { t: ' '.repeat(26) }, { t: `${l.org} ${l.dst}`, c: 'b' }, { t: ` ${l.dep} ${l.arr} ${l.eq ?? ''}` }] }));
  });
  if (a.flights.length > 6) rows.push({ t: `PAGE ${page + 1}/${Math.ceil(a.flights.length / 6)}  -  MD FOR NEXT PAGE, MU FOR PREVIOUS`, cols: [{ t: `PAGE ${page + 1}/${Math.ceil(a.flights.length / 6)}  -  `, c: 'd' }, { t: 'MD', c: 'g', act: 'MD' }, { t: ' NEXT PAGE, ', c: 'd' }, { t: 'MU', c: 'g', act: 'MU' }, { t: ' PREVIOUS', c: 'd' }] });
>>>>>>> 8cc3182 (committed)
  return rows;
}
const fareTotalLine = (t: number) => `TOTAL USD ${t.toFixed(2)}`;
export function pnrLines(p: Pnr): string[] {
  const out: string[] = [p.locator ? `RECORD LOCATOR ${p.locator}${p.cancelled ? '  *** CANCELLED ***' : ''}` : 'PNR NOT YET FILED'];
  p.names.forEach((n, i) => out.push(`${i + 1}.${n.text}`));
  p.segs.forEach((s, i) => out.push(segText(s, i)));
  p.phones.forEach((x) => out.push(`P.${x}`));
  if (p.ticketing) out.push(`T.${p.ticketing}`);
  if (p.rcvd) out.push(`R.${p.rcvd}`);
  p.filedFares.forEach((f) => out.push(`*FF ${f.label} ${f.status} ${fareTotalLine(f.total)}`));
  if (p.np) out.push('NP.VIEWTRIPITIN');
  if (p.si) out.push(`SI ${p.si.passport} / ${p.si.mobile} / ${p.si.email}`);
  if (p.queue) out.push(`QUEUE ${p.queue}`);
  p.tickets.forEach((t, i) => out.push(`TKT ${t} ${p.names[i]?.text ?? ''}`));
  if (p.dividedFrom) out.push(`DIVIDED FROM ${p.dividedFrom}`);
  if (p.dividedTo) out.push(`DIVIDED TO ${p.dividedTo}`);
  return out;
}

/* ---------- names ---------- */
const TITLES = ['MR', 'MRS', 'MS', 'DR', 'MSTR', 'MISS'];
function splitTitle(first: string): { given: string; title: string } | null {
  const t = first.trim().replace(/\s+/g, ' ').split(' '); let title = '';
  if (t.length > 1 && TITLES.includes(t[t.length - 1])) title = t.pop()!;
  const given = t.join(' ');
  return /^[A-Z][A-Z' -]*$/.test(given) ? { given, title } : null;
}
const yearsBetween = (d: Date, now: Date) => { let a = now.getFullYear() - d.getFullYear(); if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) a--; return a; };
export function parseName(body: string, now: Date): { pax?: Pax; err?: string } {
  let m: RegExpExecArray | null;
  if ((m = /^I\/([A-Z' -]+)\/([A-Z' -]+?)\*(\d{1,2})([A-Z]{3})(\d{2})$/.exec(body))) {
    const st = splitTitle(m[2]); if (!st) return { err: 'INVALID NAME' };
    if (st.title && !['MSTR', 'MISS'].includes(st.title)) return { err: 'INFANT TITLE MUST BE MSTR OR MISS' };
    const mi = MONTHS.indexOf(m[4]), yr = 2000 + +m[5] > now.getFullYear() ? 1900 + +m[5] : 2000 + +m[5], dob = new Date(yr, mi, +m[3]);
    if (mi < 0 || dob.getDate() !== +m[3]) return { err: 'INVALID DATE OF BIRTH' };
    const age = yearsBetween(dob, now);
    if (dob > now) return { err: 'DATE OF BIRTH IS IN THE FUTURE' };
    if (age > 2) return { err: `INFANT MUST BE AGE 0-2 (THIS ONE IS ${age}) - USE CHILD FORMAT *P-C${pad(age)} IF AGE 3-11` };
    return { pax: { text: `I/${m[1].trim()}/${[st.given, st.title].filter(Boolean).join(' ')}*${pad(+m[3])}${m[4]}${m[5]}`, type: 'INF' } };
  }
  if ((m = /^([A-Z' -]+)\/([A-Z' -]+?)\*(?:P-)?C(\d{1,2})$/.exec(body))) {
    const st = splitTitle(m[2]); if (!st) return { err: 'INVALID NAME' };
    if (st.title && !['MSTR', 'MISS'].includes(st.title)) return { err: 'CHILD TITLE MUST BE MSTR OR MISS' };
    const age = +m[3]; if (age < 3 || age > 11) return { err: 'CHILD AGE MUST BE 03-11 (INFANT 00-02, ADULT ABOVE 11)' };
    return { pax: { text: `${m[1].trim()}/${[st.given, st.title].filter(Boolean).join(' ')}*P-C${pad(age)}`, type: 'CNN' } };
  }
  if ((m = /^([A-Z' -]+)\/([A-Z' -]+)$/.exec(body))) {
    const st = splitTitle(m[2]); if (!st) return { err: 'INVALID NAME' };
    if (st.title === 'MSTR' || st.title === 'MISS') return { err: 'MSTR/MISS IS FOR A CHILD OR INFANT: ADD *P-C08 (CHILD) OR USE N.I/ FOR AN INFANT' };
    return { pax: { text: `${m[1].trim()}/${[st.given, st.title].filter(Boolean).join(' ')}`, type: 'ADT' } };
  }
  return { err: 'INVALID NAME FORMAT - N.SURNAME/FIRST SECOND TITLE' };
}

/* ---------- fares ---------- */
const countTypes = (p: Pnr) => { const c = { ADT: 0, CNN: 0, INF: 0 }; p.names.forEach((n) => c[n.type]++); return c; };
const seatsSold = (p: Pnr) => (p.segs[0]?.pax ?? 0);
const parseList = (s: string): number[] | null => {
  const out: number[] = [];
  for (const part of s.split('.').filter(Boolean)) {
    const r = /^(\d+)(?:-(\d+))?$/.exec(part); if (!r) return null;
    const a = +r[1], b = r[2] ? +r[2] : a; if (b < a) return null; for (let i = a; i <= b; i++) out.push(i);
  }
  return out.length ? out : null;
};
function bestClass(seg: Seg): string {
  const seats = legSeats(seg), cab = cabinOf(seg.cls);
  if (cab !== 'Y') return seg.cls;
  return ECON_CHEAPEST_FIRST.find((c) => seats[c] >= seg.pax) ?? seg.cls;
}
function buildQuote(p: Pnr, segIdx: number[], paxIdx: number[], classes: string[], label: string): FareQuote {
  const types = paxIdx.map((i) => (p.names.length ? p.names[i].type : 'ADT') as PaxType);
  const base = segIdx.reduce((a, si, k) => a + p.segs[si].base * CLASS_MULT[classes[k]], 0), c = { ADT: 0, CNN: 0, INF: 0 };
  types.forEach((t) => c[t]++);
  let total = 0; const lines: string[] = [];
  (['ADT', 'CNN', 'INF'] as PaxType[]).filter((t) => c[t]).forEach((t) => {
    const fare = base * PAXMULT[t], tax = t === 'INF' ? 0 : fare * 0.18, sub = (fare + tax) * c[t]; total += sub;
    lines.push(`${t} x${c[t]}  FARE ${fare.toFixed(2)}  TAX ${tax.toFixed(2)}  = USD ${sub.toFixed(2)}`);
  });
  return { key: `${segIdx.join('.')}|${paxIdx.join('.')}`, label, segs: segIdx.map((i) => i + 1), pax: paxIdx.map((i) => i + 1), lines, total, status: 'G' };
}
const invalidateFares = (p: Pnr) => { p.fares = []; p.filedFares.forEach((f) => (f.status = 'X')); };

/* ---------- fare shopping ---------- */
function fsOptions(trip: { org: string; dst: string; date: string }[], cabin: string | undefined, pax: number): FsOption[] {
  const als = airlinesFor(trip[0].org, trip[0].dst), opts: FsOption[] = [];
  for (let k = 0; k < 6; k++) {
    const al = als[k % als.length], idx = Math.floor(k / als.length), legs: Leg[] = [];
    trip.forEach((t, ti) => legs.push(...itinerary(al, t.org, t.dst, t.date, idx + ti)));
    const cls = cabin === 'BUSNS' ? 'J' : cabin === 'FIRST' ? 'F' : ['Q', 'K', 'H', 'M'][hash(al + k) % 4];
    opts.push({ line: 0, al, cls, price: +(legs.reduce((a, l) => a + l.base, 0) * CLASS_MULT[cls] * (1 + 0.18)).toFixed(2), legs });
  }
  opts.sort((a, b) => a.price - b.price); opts.forEach((o, i) => (o.line = i + 1));
  return opts;
}

/* ---------- help ---------- */
export const HELP = [
  'LEVEL ONE COMMANDS (GDS-STYLE TRAINER)',
  '.CE NAIROBI / .CD NBO   CITY ENCODE / DECODE       .AE OMAN AIR / .AD WY   AIRLINE     .LE LIBYA / .LD LY   COUNTRY',
  'A20DECNBODXB*EK         AVAILABILITY (OPTIONAL *AIRLINE)      MD / MU   PAGE DOWN / UP',
  '01M1                    SELL: 0 + SEATS + CLASS + LINE (OR CLICK A CLASS = SELECT A SEAT)',
  'FSNBO20DECDXB+:USD      FARE SHOPPING ONE WAY     FSNBO20DECDXB30DECNBO+:USD  ROUNDTRIP     FS2NBO...  2 SEATS',
<<<<<<< HEAD
  '++-BUSNS / ++-FIRST     ADD AFTER :USD FOR BUSINESS / FIRST.   S1  SELECT FARE LINE 1 (OR CLICK THE LINE)',
=======
  '++-BUSNS / ++-FIRST     ADD AFTER :USD FOR BUSINESS / FIRST.   S1  BOOK PRICING OPTION 1 (OR CLICK «BOOK»)',
>>>>>>> 8cc3182 (committed)
  'N.SURNAME/FIRST SECOND TITLE            ADULT       N.SURNAME/FIRST TITLE*P-C09    CHILD (AGE 03-11)',
  'N.I/SURNAME/FIRST TITLE*12FEB25         INFANT (DATE OF BIRTH, AGE 0-2)     N1@  DELETE NAME 1',
  'P.NBOT*PHONE NAME   T.T*   R.YOURNAME   ER = END AND RETRIEVE (SEGMENTS BECOME HK)',
  '*R DISPLAY PNR   *-SURNAME / *REFERENCE   RETRIEVE   IR   IGNORE AND REDISPLAY   I   IGNORE',
  'X1  X2  X3.4  X2-4      CANCEL SEGMENTS (THEN R.NAME, ER, ER)',
  'FQBB:USD  FQ:USD  FQBBK  FQ:USD/P1  FQBBS1.4:USD   PRICING (BEST BUY / AS BOOKED / REBOOK / PASSENGER / SEGMENTS)',
  '*FF *NP *SI *HTI *HTE *DV   DISPLAYS     NP.VIEWTRIPITIN   QEB/PCC   DP1  F   DIVIDE     CLEAR   HELP',
];

/* ---------- the command processor ---------- */
export function run(raw: string, s0: Session, ctx: Ctx, extra?: Record<string, string>): RunResult {
  const cmd = raw.trim().toUpperCase();
  const s = clone(s0), p = s.pnr; let store = ctx.store, m: RegExpExecArray | null;
  const now = ctx.now;
  const fail = (msg: string): RunResult => ({ out: [{ t: msg, err: true }], session: s0, ok: false, store });
  const done = (out: (string | Out)[], opt?: { clear?: boolean }): RunResult => ({ out: out.map((o) => (typeof o === 'string' ? { t: o } : o)), session: s, ok: true, clear: opt?.clear, store });
  const touch = () => { if (p.locator) p.dirty = true; };
  const save = () => { store = { ...store, [p.locator!]: { ...clone(p), dirty: false, confirm: null, split: null, savedAt: Date.now() } }; };
  const newLoc = () => { let l: string; do { l = (hash(Date.now() + '' + Math.random()).toString(36).toUpperCase() + 'ABCDEF').replace(/[^A-Z0-9]/g, '').slice(0, 6); } while (store[l]); return l; };

  if (!cmd) return { out: [], session: s0, ok: true, store };
  if (cmd !== 'ER') p.confirm = null;
  if (cmd === 'HELP') return { out: HELP.map((t) => ({ t })), session: s0, ok: true, store };

  /* codes */
  if ((m = /^\.([ACL])([ED])\s*(.+)$/.exec(cmd))) {
    const [, subj, dir, arg] = m, a = arg.trim();
    const tbl: Record<string, string> = subj === 'A' ? Object.fromEntries(Object.entries(AIRLINES).map(([k, v]) => [k, v.name])) : subj === 'L' ? COUNTRIES : CITIES;
    if (dir === 'D') return tbl[a] ? done([`${a} = ${tbl[a]}`]) : fail('NO ' + (subj === 'A' ? 'AIRLINE' : subj === 'L' ? 'COUNTRY' : 'CITY') + ' FOUND FOR THAT CODE');
    const names = Object.entries(tbl);
    let hit = names.find(([, n]) => n === a) ?? (subj === 'C' && CITY_ALIAS[a.replace(/ /g, '')] ? [CITY_ALIAS[a.replace(/ /g, '')], tbl[CITY_ALIAS[a.replace(/ /g, '')]]] : undefined);
    if (!hit) { const part = names.filter(([, n]) => n.startsWith(a)); if (part.length === 1) hit = part[0]; }
    return hit ? done([`${hit[1]} = ${hit[0]}`]) : fail('NOT FOUND - CHECK THE SPELLING');
  }

  /* availability / paging */
  if ((m = /^A(\d{1,2})([A-Z]{3})([A-Z]{3})([A-Z]{3})(?:\*([A-Z0-9]{2}))?$/.exec(cmd))) {
    const [, d, mo, o, x, al] = m;
    if (!validDate(+d, mo)) return fail('INVALID DATE');
    if (!CITIES[o] || !CITIES[x]) return fail('INVALID CITY CODE - USE .CE');
    if (grp(o) === grp(x)) return fail('ORIGIN AND DESTINATION SAME');
    if (al && !AIRLINES[al]) return fail('INVALID AIRLINE CODE - USE .AE');
    s.avail = makeAvail(o, x, normDate(d, mo), al); s.page = 0; s.options = null;
    return done(availRows(s.avail, 0));
  }
  if (cmd === 'MD' || cmd === 'MU') {
    if (!s.avail) return fail('NO DISPLAY TO PAGE');
    const last = Math.ceil(s.avail.flights.length / 6) - 1;
    if (cmd === 'MD') { if (s.page >= last) return fail('END OF DISPLAY'); s.page++; } else { if (s.page <= 0) return fail('TOP OF DISPLAY'); s.page--; }
    return done(availRows(s.avail, s.page));
  }

  /* sell from availability */
  if ((m = /^0(\d)([A-Z])(\d{1,2})$/.exec(cmd))) {
    if (p.cancelled) return fail('PNR IS CANCELLED');
    if (!s.avail) return fail('NO AVAILABILITY DISPLAYED');
    const n = +m[1], f = s.avail.flights[+m[3] - 1];
    if (!f) return fail('INVALID LINE NUMBER');
    const seats = legSeats(f.legs[0]);
    if (!(m[2] in seats)) return fail('INVALID CLASS');
    if (n < 1 || seats[m[2]] < n) return fail(`CLASS ${m[2]} NOT AVAILABLE - ${seats[m[2]]} SEATS`);
    if (p.segs.length && p.segs[0].pax !== n) return fail(`SEATS MUST MATCH THE EXISTING ITINERARY (${p.segs[0].pax})`);
    const start = p.segs.length;
    f.legs.forEach((l) => p.segs.push({ ...l, cls: m![2], pax: n, hk: false }));
    invalidateFares(p); touch(); p.history.push({ kind: 'I', text: `SELL ${f.legs.map((l) => l.al + l.no).join('/')} ${m[2]} ${f.legs[0].date} ${n}PAX` });
    return done(p.segs.slice(start).map((g, i) => segText(g, start + i)));
  }

  /* fare shopping */
  if ((m = /^FS(\d)?([A-Z]{3})((?:\d{1,2}[A-Z]{3}[A-Z]{3})+)\+:USD(?:\+\+-(BUSNS|FIRST))?$/.exec(cmd))) {
    const pax = m[1] ? +m[1] : 1, trip: { org: string; dst: string; date: string }[] = []; let prev = m[2];
    for (const t of m[3].matchAll(/(\d{1,2})([A-Z]{3})([A-Z]{3})/g)) { trip.push({ org: prev, dst: t[3], date: normDate(t[1], t[2]) }); if (!validDate(+t[1], t[2])) return fail('INVALID DATE'); prev = t[3]; }
    if (pax < 1 || pax > 9) return fail('NUMBER OF PASSENGERS MUST BE 1-9');
    for (const t of trip) { if (!CITIES[t.org] || !CITIES[t.dst]) return fail('INVALID CITY CODE - USE .CE'); if (grp(t.org) === grp(t.dst)) return fail('ORIGIN AND DESTINATION SAME'); }
    s.options = fsOptions(trip, m[4], pax); s.optionsPax = pax; s.avail = null;
<<<<<<< HEAD
    const head = `FARE SHOPPING ${trip.map((t) => t.org + t.dst + ' ' + t.date).join(' / ')}${m[4] ? ' ' + (m[4] === 'BUSNS' ? 'BUSINESS' : 'FIRST') : ''}  ${pax} PAX  (PRICE PER ADULT, USD)`;
    const rows: Out[] = [{ t: head }];
    s.options.forEach((o) => {
      rows.push({ t: `${String(o.line).padStart(2)} ${o.al}  USD ${o.price.toFixed(2)}  CLASS ${o.cls}   ${o.legs.map((l) => l.al + l.no).join('/')}`, opt: o.line });
      o.legs.forEach((l) => rows.push({ t: `     ${l.org}${l.dst} ${l.date} ${l.al}${String(l.no).padStart(4)} ${l.dep} ${l.arr}`, opt: o.line }));
    });
    rows.push({ t: 'SELECT A FARE: CLICK THE LINE OR TYPE S1' });
=======
    const itin = s.options.length * 5 + (hash(m[0]) % 17);
    const rows: Out[] = [{ t: `FARE SHOPPING ${trip.map((t) => t.org + t.dst + ' ' + t.date).join(' / ')}${m[4] ? ' ' + (m[4] === 'BUSNS' ? 'BUSINESS' : 'FIRST') : ''}  ${pax} PAX` }];
    rows.push({ t: `TTL OF ${s.options.length}   PRICING OPTIONS AND ${itin}    ITINERARY OPTIONS RETURNED` });
    s.options.forEach((o) => {
      const total = `${o.price.toFixed(2)} USD`;
      rows.push({ t: '' });
      rows.push({ t: `PRICING OPTION ${o.line}`.padEnd(34) + 'TOTAL AMOUNT   ' + total, cols: [{ t: `PRICING OPTION ${o.line}`.padEnd(34) }, { t: 'TOTAL AMOUNT   ' }, { t: total, c: 'g' }] });
      rows.push({ t: 'ADT'.padEnd(34) + 'TAX INCLUDED' });
      o.legs.forEach((l, k) => rows.push({
        t: `${k + 1}   ${l.al}  ${String(l.no).padStart(4)}  ${o.cls}  ${l.date} ${l.org} ${l.dst}  ${l.dep}  ${l.arr}  ${weekday(l.date, now)}  ${l.eq ?? ''}  ${fareBasis(o.cls, o.al + o.line + k)}`,
        cols: [{ t: `${k + 1}   ` }, { t: l.al, c: 'b' }, { t: '  ' }, { t: String(l.no).padStart(4), c: 'b' }, { t: `  ${o.cls}  ${l.date} ` }, { t: `${l.org} ${l.dst}`, c: 'b' }, { t: `  ${l.dep}  ${l.arr}  ${weekday(l.date, now)}  ` }, { t: l.eq ?? '', c: 'b' }, { t: `  ${fareBasis(o.cls, o.al + o.line + k)}` }],
      }));
      rows.push({ t: '«BOOK»   +TQ'.padEnd(46) + 'D  R  +' + (o.legs.length + 1), cols: [{ t: '«BOOK»', c: 'g', act: `S${o.line}`, tip: `Book pricing option ${o.line} (S${o.line})` }, { t: '   ' }, { t: '+TQ', c: 'g' }, { t: ' '.repeat(30) }, { t: `D  R  +${o.legs.length + 1}`, c: 'b' }] });
    });
    rows.push({ t: '' }); rows.push({ t: 'TO BOOK: CLICK «BOOK» UNDER A PRICING OPTION, OR TYPE S1' });
>>>>>>> 8cc3182 (committed)
    return done(rows);
  }
  if ((m = /^S(\d{1,2})$/.exec(cmd))) {
    if (!s.options) return fail('NO FARE SHOPPING DISPLAY');
    if (p.cancelled) return fail('PNR IS CANCELLED');
    const o = s.options[+m[1] - 1]; if (!o) return fail('INVALID LINE NUMBER');
    if (p.segs.length && p.segs[0].pax !== s.optionsPax) return fail(`SEATS MUST MATCH THE EXISTING ITINERARY (${p.segs[0].pax})`);
    const bad = o.legs.findIndex((l) => legSeats(l)[o.cls] < s.optionsPax); if (bad >= 0) return fail(`CLASS ${o.cls} NOT AVAILABLE ON ${o.legs[bad].al}${o.legs[bad].no}`);
    const start = p.segs.length;
    o.legs.forEach((l) => p.segs.push({ ...l, cls: o.cls, pax: s.optionsPax, hk: false }));
    invalidateFares(p); touch(); p.history.push({ kind: 'I', text: `FARE SHOP SELL ${o.al} ${o.legs.length} SEG ${s.optionsPax}PAX` });
    return done(p.segs.slice(start).map((g, i) => segText(g, start + i)));
  }

  /* PNR elements */
  if ((m = /^N\.(.+)$/.exec(cmd))) {
    if (p.cancelled) return fail('PNR IS CANCELLED');
    if (p.names.length >= 9) return fail('MAXIMUM 9 NAMES');
    const r = parseName(m[1], now); if (!r.pax) return fail(r.err!);
    p.names.push(r.pax); invalidateFares(p); touch();
    return done([`${p.names.length}.${r.pax.text}  (${r.pax.type === 'ADT' ? 'ADULT' : r.pax.type === 'CNN' ? 'CHILD' : 'INFANT - NO SEAT'})`]);
  }
  if ((m = /^N(\d)@$/.exec(cmd))) {
    const i = +m[1] - 1; if (!p.names[i]) return fail('INVALID NAME NUMBER');
    const gone = p.names.splice(i, 1)[0]; invalidateFares(p); touch();
    return done([`NAME DELETED: ${gone.text}`, ...p.names.map((n, k) => `${k + 1}.${n.text}`)]);
  }
  if ((m = /^P\.([A-Z]{3})(T\*|\/)?(.{3,})$/.exec(cmd))) { p.phones.push(`${m[1]}${m[2] ?? ' '}${m[3]}`); touch(); return done([`P.${p.phones[p.phones.length - 1]}`]); }
  if ((m = /^T\.(T\*|TAU\/\d{1,2}[A-Z]{3})$/.exec(cmd))) { p.ticketing = m[1]; touch(); return done([`T.${p.ticketing}`]); }
  if ((m = /^R\.([A-Z][A-Z ]*)$/.exec(cmd))) { p.rcvd = m[1].trim(); return done([`R.${p.rcvd}`]); }
  if (cmd === 'NP.VIEWTRIPITIN') { if (!p.locator) return fail('FILE THE PNR FIRST (ER)'); p.np = true; touch(); return done(['NP.VIEWTRIPITIN ADDED - FARE WILL NOT SHOW ON THE SHARED ITINERARY']); }
  if (extra && cmd === 'PNR>SSR') {
    if (!p.locator) return fail('FILE THE PNR FIRST (ER)');
    const { passport, mobile, email } = extra; if (!passport || !mobile || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) return fail('PASSPORT, MOBILE AND A VALID EMAIL ARE REQUIRED');
    p.si = { passport: passport.toUpperCase(), mobile, email: email.toUpperCase() }; touch(); return done(['SPECIAL SERVICE ADDED: PASSPORT, MOBILE, EMAIL']);
  }

  /* cancel segments */
  if (cmd === 'XI') {
    if (!p.segs.length) return fail('NO ITINERARY TO CANCEL');
    p.segs = []; invalidateFares(p); touch(); p.history.push({ kind: 'I', text: 'CANCEL ALL SEGMENTS (XI)' });
    return done(['ALL ITINERARY CANCELLED', 'R.NAME THEN ER ER TO CANCEL THE WHOLE PNR']);
  }
  if ((m = /^X([\d.-]+)$/.exec(cmd))) {
    const list = parseList(m[1]); if (!list || list.some((n) => !p.segs[n - 1])) return fail('INVALID SEGMENT NUMBER');
    p.segs = p.segs.filter((_, i) => !list.includes(i + 1)); invalidateFares(p); touch(); p.history.push({ kind: 'I', text: `CANCEL SEGMENT ${list.join(',')}` });
    return done(['SEGMENT(S) CANCELLED', ...p.segs.map((g, i) => segText(g, i)), ...(p.segs.length ? [] : ['NO ITINERARY LEFT - R.NAME THEN ER ER TO CANCEL THE WHOLE PNR'])]);
  }

  /* pricing */
  if ((m = /^FQ(BB)?(K)?(?:S([\d.-]+))?(?::([A-Z]{3}))?(?:\/P(\d+))?$/.exec(cmd))) {
    const [, bb, rebook, sl, cur, pn] = m;
    if (rebook && !bb) return fail('INVALID ENTRY - TYPE HELP');
    if (cur && cur !== 'USD') return fail('ONLY USD IS AVAILABLE IN THE TRAINER');
    if (!p.segs.length) return fail('NEED ITINERARY');
    const segIdx = sl ? (parseList(sl) ?? []).map((n) => n - 1) : p.segs.map((_, i) => i);
    const paxCount = p.names.length || seatsSold(p), paxIdx = pn ? [+pn - 1] : Array.from({ length: paxCount }, (_, i) => i);
    if (!segIdx.length || segIdx.some((i) => !p.segs[i]) || paxIdx.some((i) => i < 0 || i >= paxCount)) return fail('NO VALID FARE FOR INPUT CRITERIA');
    const booked = segIdx.map((i) => p.segs[i].cls), best = segIdx.map((i) => bestClass(p.segs[i])), differs = bb && booked.some((c, k) => c !== best[k]);
    const label = `${bb ? 'FQBB' : 'FQ'}${sl ? 'S' + sl : ''}${pn ? '/P' + pn : ''}`;
    const lines = (q: FareQuote, title: string): string[] => [title, ...segIdx.map((i) => segText(p.segs[i], i)), ...q.lines, fareTotalLine(q.total)];
    if (rebook) {
      segIdx.forEach((i, k) => (p.segs[i].cls = best[k]));
      const q = buildQuote(p, segIdx, paxIdx, best, label); p.fares = [...p.fares.filter((f) => f.key !== q.key), q]; touch();
      return done(lines(q, 'FARE QUOTE BEST BUY - REBOOKED TO LOWEST AVAILABLE CLASS'));
    }
    if (differs) {
      const q = buildQuote(p, segIdx, paxIdx, best, label);
      return done([...lines(q, 'BEST BUY FARE (NOT STORED)'), `*** CLASS CHANGE NEEDED: ${booked.join('/')} -> ${best.join('/')} ***`, 'ENTER FQBBK TO REBOOK AND STORE THIS FARE, OR FQ:USD TO PRICE AS BOOKED (NO REBOOK)']);
    }
    const q = buildQuote(p, segIdx, paxIdx, booked, label); p.fares = [...p.fares.filter((f) => f.key !== q.key), q]; touch();
    return done(lines(q, bb ? 'FARE QUOTE BEST BUY' : 'FARE QUOTE AS BOOKED'));
  }

  /* displays */
  if (cmd === '*R') {
    if (!p.segs.length && !p.names.length && !p.locator) return done(['PNR IS EMPTY'], { clear: true });
    return done(pnrLines(p), { clear: true });
  }
  if (cmd === '*FF') {
    if (!p.filedFares.length) return fail('NO FILED FARE - FQBB:USD, R.NAME, ER');
    return done(['FILED FARE  (G = GUARANTEED, X = EXPIRED)', ...p.filedFares.flatMap((f) => [`${f.label}  STATUS ${f.status}  SEGS ${f.segs.join('.')}  PAX ${f.pax.join('.')}`, ...f.lines, fareTotalLine(f.total)])]);
  }
  if (cmd === '*NP') return p.np ? done(['NP.VIEWTRIPITIN  FARE SUPPRESSED ON THE SHARED ITINERARY']) : fail('NO NP ELEMENT - NP.VIEWTRIPITIN');
  if (cmd === '*SI') return p.si ? done(['SERVICE INFORMATION', `PASSPORT ${p.si.passport}`, `MOBILE   ${p.si.mobile}`, `EMAIL    ${p.si.email}`]) : fail('NO SERVICE INFORMATION - PNR MENU, EDIT SPECIAL SERVICE');
  if (cmd === '*HTI' || cmd === '*HTE') {
    if (!p.tickets.length) return fail('NO TICKETING DATA - TICKET NOT ISSUED YET (QUEUE TO THE IATA AGENT, THEN IR)');
    return cmd === '*HTI'
      ? done(['TICKETING INFORMATION', ...p.tickets.map((t, i) => ` ${i + 1}. ${t}  ${p.names[i]?.text ?? ''}  ISSUED ${p.issuedOn}  ${p.queue ?? ''}`)])
      : done(['E-TICKET RECORD', ...p.tickets.map((t) => ` ${t}  ETKT  OK FOR TRAVEL`)]);
  }
  if (cmd === '*DV') {
    if (!p.dividedTo && !p.dividedFrom) return fail('NO DIVIDE DATA ON THIS PNR');
    return done(['DIVIDED BOOKING', ...(p.dividedTo ? [`ORIGINAL ${p.locator}  ->  NEW RECORD ${p.dividedTo}`] : []), ...(p.dividedFrom ? [`THIS RECORD ${p.locator} WAS DIVIDED FROM ${p.dividedFrom}`] : []), ...p.names.map((n, i) => `${i + 1}.${n.text}`)]);
  }

  /* retrieve */
  if ((m = /^\*-([A-Z' ]+)$/.exec(cmd))) {
    const hits = Object.values(store).filter((x) => x.names.some((n) => n.text.split('/')[n.type === 'INF' ? 1 : 0].startsWith(m![1].trim())));
    if (!hits.length) return fail('NO RECORD FOUND FOR THAT SURNAME');
    if (hits.length === 1) { s.pnr = { ...clone(hits[0]), rcvd: '', dirty: false, confirm: null }; return done(pnrLines(s.pnr), { clear: true }); }
    s.pick = hits.map((h) => ({ locator: h.locator!, label: `${h.locator}  ${h.names.map((n) => n.text).join(' ; ')}` }));
    return done(['SEVERAL RECORDS FOUND - ENTER *1, *2 ...', ...s.pick.map((x, i) => `${i + 1}. ${x.label}`)]);
  }
  if ((m = /^\*(\d{1,2})$/.exec(cmd))) {
    const it = s.pick?.[+m[1] - 1]; if (!it) return fail('NO LIST TO PICK FROM');
    s.pnr = { ...clone(store[it.locator]), rcvd: '', dirty: false, confirm: null }; s.pick = null; return done(pnrLines(s.pnr), { clear: true });
  }
  if ((m = /^\*([A-Z0-9]{6})$/.exec(cmd))) {
    const r = store[m[1]]; if (!r) return fail('NO RECORD FOUND FOR THAT REFERENCE');
    s.pnr = { ...clone(r), rcvd: '', dirty: false, confirm: null }; return done(pnrLines(s.pnr), { clear: true });
  }
  if (cmd === 'IR') {
    if (!p.locator || !store[p.locator]) return fail('NO FILED PNR TO REDISPLAY - USE I TO START A NEW ONE');
    s.pnr = { ...clone(store[p.locator]), rcvd: '', dirty: false, confirm: null }; return done(pnrLines(s.pnr), { clear: true });
  }
  if (cmd === 'I') return { out: [{ t: 'IGNORED' }], session: { ...newSession() }, ok: true, store, clear: true };

  /* ER */
  if (cmd === 'ER') {
    const validate = (): string | null => {
      if (!p.names.length) return 'NEED NAME';
      const c = countTypes(p); if (!c.ADT) return 'NEED AT LEAST ONE ADULT';
      if (c.INF > c.ADT) return 'ONE INFANT PER ADULT ONLY';
      if (p.segs.some((g) => g.pax !== c.ADT + c.CNN)) return `SEATS SOLD (${seatsSold(p)}) MUST EQUAL ADULTS + CHILDREN (${c.ADT + c.CNN}) - INFANTS TAKE NO SEAT`;
      if (!p.phones.length) return 'NEED PHONE';
      if (!p.ticketing) return 'NEED TICKET LIMIT (T.T*)';
      if (!p.rcvd) return 'NEED RECEIVED FROM (R.YOURNAME)';
      return null;
    };
    if (!p.locator) {
      if (!p.segs.length) return fail('NEED ITINERARY');
      const e = validate(); if (e) return fail(e);
      p.locator = newLoc(); p.segs.forEach((g) => (g.hk = true)); p.filedFares = p.fares.map((f) => ({ ...f, status: 'G' as const })); p.fares = [];
      p.dirty = false; p.history.push({ kind: 'I', text: `PNR FILED ${p.locator} - SEGMENTS HK` }); save();
      return done([`PNR FILED - RECORD LOCATOR ${p.locator}`, ...pnrLines(p).slice(1)]);
    }
    if (!p.dirty) return done(['NO CHANGES TO FILE']);
    if (!p.rcvd) return fail('NEED RECEIVED FROM (R.YOURNAME)');
    if (!p.segs.length) {
      if (p.confirm !== 'cancel') { p.confirm = 'cancel'; return done(['*** NO ITINERARY LEFT - ENTER ER AGAIN TO CANCEL THE PNR ***']); }
      p.cancelled = true; p.dirty = false; p.history.push({ kind: 'E', text: 'PNR CANCELLED' }); save(); return done([`PNR ${p.locator} CANCELLED`]);
    }
    const e = validate(); if (e) return fail(e);
    if (p.divPending && p.confirm !== 'divide') { p.confirm = 'divide'; return done(['*** DIVIDE PENDING - ENTER ER AGAIN TO CONFIRM ***']); }
    p.segs.forEach((g) => (g.hk = true)); p.filedFares = [...p.filedFares.filter((f) => !p.fares.some((q) => q.key === f.key)), ...p.fares.map((f) => ({ ...f, status: 'G' as const }))]; p.fares = [];
    p.divPending = false; p.dirty = false; p.history.push({ kind: 'I', text: 'PNR UPDATED' }); save();
    return done([`PNR ${p.locator} UPDATED`, ...pnrLines(p).slice(1)]);
  }

  /* queue to IATA agent */
  if ((m = /^QEB\/([A-Z0-9]{2,6})(?:\/(\d{1,3}(?:-\d{1,3})?))?$/.exec(cmd))) {
    if (!p.locator) return fail('FILE THE PNR FIRST (ER)');
    if (p.dirty) return fail('FILE YOUR CHANGES FIRST (R.NAME, ER) - OR IR TO IGNORE THEM');
    p.queue = `QEB/${m[1]}${m[2] ? '/' + m[2] : ''}`; p.history.push({ kind: 'E', text: `QUEUED ${p.queue}` }); save();
    return done([`PNR ${p.locator} PLACED ON QUEUE ${p.queue}`, 'CALL THE IATA AGENT AND GIVE THE REFERENCE NUMBER ' + p.locator]);
  }

  /* divide */
  if ((m = /^DP(\d)$/.exec(cmd))) {
    if (!p.locator) return fail('RETRIEVE A FILED PNR FIRST (IR)');
    if (p.cancelled) return fail('PNR IS CANCELLED');
    if (p.split) return fail('A DIVIDE IS ALREADY IN PROGRESS - ENTER F');
    const i = +m[1] - 1, who = p.names[i]; if (!who) return fail('INVALID NAME NUMBER');
    if (p.names.length < 2) return fail('NEED AT LEAST 2 PASSENGERS TO DIVIDE');
    if (who.type === 'INF') return fail('AN INFANT CANNOT BE DIVIDED ALONE - DIVIDE THE ADULT');
    if (who.type === 'CNN') return fail('A CHILD MUST TRAVEL WITH AN ADULT - DIVIDE THE ADULT');
    const adults = p.names.map((n, k) => ({ n, k })).filter((x) => x.n.type === 'ADT'), infants = p.names.map((n, k) => ({ n, k })).filter((x) => x.n.type === 'INF');
    const a = adults.findIndex((x) => x.k === i), moveIdx = [i, ...(infants[a] ? [infants[a].k] : [])];
    const left = p.names.filter((_, k) => !moveIdx.includes(k)), lc = { ADT: 0, CNN: 0, INF: 0 }; left.forEach((n) => lc[n.type]++);
    if (!left.length) return fail('NOTHING WOULD BE LEFT ON THE ORIGINAL RECORD');
    if (!lc.ADT) return fail('THE REMAINING PASSENGERS NEED AN ADULT');
    const moved = moveIdx.map((k) => p.names[k]), mSeats = moved.filter((n) => n.type !== 'INF').length;
    const sp: Pnr = { ...newPnr(), names: moved, segs: p.segs.map((g) => ({ ...g, pax: mSeats, hk: true })), phones: [...p.phones], ticketing: p.ticketing, rcvd: p.rcvd, history: [{ kind: 'I', text: `DIVIDED FROM ${p.locator}` }], dividedFrom: p.locator };
    p.names = left; p.segs = p.segs.map((g) => ({ ...g, pax: lc.ADT + lc.CNN })); p.split = sp; invalidateFares(p); p.dirty = true; p.divPending = true;
    return done([`PASSENGER(S) MOVED TO A NEW RECORD: ${moved.map((n) => n.text).join(' ; ')}`, 'ENTER R.YOURNAME THEN F TO FILE THE DIVIDED RECORD']);
  }
  if (cmd === 'F') {
    if (!p.split) return fail('NO DIVIDE IN PROGRESS');
    if (!p.rcvd) return fail('NEED RECEIVED FROM (R.YOURNAME) BEFORE F');
    const nl = newLoc(); const rec: Pnr = { ...p.split, locator: nl, rcvd: p.rcvd, dirty: false, savedAt: Date.now(), dividedFrom: p.locator };
    store = { ...store, [nl]: rec }; p.dividedTo = nl; p.split = null; p.rcvd = '';
    return done([`DIVIDED RECORD FILED: ${nl}`, 'NOW ENTER R.YOURNAME, ER, ER FOR THE ORIGINAL RECORD']);
  }

  return fail('INVALID ENTRY - TYPE HELP');
}

/* The IATA agent's desk (training): issues tickets for a PNR that has been queued to them. */
export function issueByAgent(store: Record<string, Pnr>, locator: string, now: Date): { store: Record<string, Pnr>; msg: string[]; ok: boolean } {
  const r = store[locator]; if (!r) return { store, msg: ['NO SUCH RECORD'], ok: false };
  if (r.cancelled) return { store, msg: ['PNR IS CANCELLED'], ok: false };
  if (r.tickets.length) return { store, msg: ['ALREADY TICKETED'], ok: false };
  if (!r.queue) return { store, msg: [`PNR ${locator} IS NOT ON MY QUEUE - QUEUE IT FIRST (QEB/PCC)`], ok: false };
  if (!r.filedFares.some((f) => f.status === 'G')) return { store, msg: ['AGENT CHECK FAILED: NO GUARANTEED FILED FARE (*FF) - FQBB:USD, R.NAME, ER'], ok: false };
  if (!r.si) return { store, msg: ['AGENT CHECK FAILED: NO SERVICE INFORMATION (*SI) - PASSPORT, MOBILE, EMAIL'], ok: false };
  const pre = AIRLINES[r.segs[0]?.al]?.prefix ?? '706';
  const tickets = r.names.map((n, i) => `${pre}-${String(hash(locator + n.text + i)).padStart(10, '0').slice(0, 10)}`);
  const on = `${pad(now.getDate())}${MONTHS[now.getMonth()]}`;
  const upd: Pnr = { ...r, tickets, issuedOn: on, history: [...r.history, { kind: 'E', text: `TICKETS ISSUED BY IATA AGENT (${tickets.length})` }] };
  return { store: { ...store, [locator]: upd }, msg: [`IATA AGENT: TICKETS ISSUED FOR ${locator}`, ...(r.np ? [] : ['NOTE: *NP WAS NOT ADDED - THE FARE WILL SHOW ON THE SHARED ITINERARY'])], ok: true };
}

/* One ticket per passenger, for printing (only after the IATA agent has issued). */
export function buildTickets(p: Pnr): TicketData[] {
  if (!p.locator || !p.tickets.length || !p.segs.length || p.cancelled) return [];
  const base = p.segs.reduce((a, g) => a + g.base * CLASS_MULT[g.cls], 0);
  return p.names.map((n, i) => {
    const fare = base * PAXMULT[n.type], tax = n.type === 'INF' ? 0 : fare * 0.18;
    return {
      passenger: n.text.replace(/\*.*$/, '').replace(/^I\//, '').trim(), paxType: n.type, pnr: p.locator!, ticketNo: p.tickets[i], fare: +fare.toFixed(2), tax: +tax.toFixed(2), currency: 'USD',
      issuedAt: new Date().toISOString(), training: true, hideFare: p.np,
      segments: p.segs.map((g) => ({ airline: `${AIRLINES[g.al]?.name ?? g.al} (${g.al})`, flightNo: String(g.no), from: `${CITIES[g.org] ?? g.org} (${g.org})`, to: `${CITIES[g.dst] ?? g.dst} (${g.dst})`, date: g.date, dep: g.dep, arr: g.arr, cls: g.cls })),
    };
  });
}

/* ---------- demo records so students can practise retrieval, cancelling and dividing ---------- */
const mkSeg = (al: string, org: string, dst: string, date: string, idx: number, cls: string, pax: number): Seg => ({ ...mkLeg(al, org, dst, date, idx).leg, cls, pax, hk: true });
const dobYearsAgo = (y: number, now: Date) => `${pad(Math.min(now.getDate(), 28))}${MONTHS[now.getMonth()]}${pad((now.getFullYear() - y) % 100)}`;
export function seedStore(now: Date): Record<string, Pnr> {
  const base = (loc: string, names: Pax[], segs: Seg[]): Pnr => ({ ...newPnr(), locator: loc, names, segs, phones: ['NBOT*0722000111 TRAINER'], ticketing: 'T*', rcvd: 'TRAINER', history: [{ kind: 'I', text: `PNR FILED ${loc} - SEGMENTS HK` }], savedAt: now.getTime() });
  const a = (t: string): Pax => ({ text: t, type: 'ADT' });
  const t4 = base('TRAIN4', [a('NOOR/SAIDA MS')], [mkSeg('EK', 'NBO', 'DXB', '10FEB', 0, 'M', 1), mkSeg('EK', 'DXB', 'NBO', '20FEB', 0, 'M', 1)]);
  t4.filedFares = [buildQuote(t4, [0, 1], [0], ['M', 'M'], 'FQ')]; t4.np = true; t4.si = { passport: 'A1234567', mobile: '0722000111', email: 'NOOR@EXAMPLE.COM' };
  return {
    TRAIN4: t4,
    TRAIN1: base('TRAIN1', [a('OMAR/ALI MR')], [mkSeg('KQ', 'NBO', 'MBA', '10JAN', 0, 'M', 1), mkSeg('KQ', 'MBA', 'NBO', '12JAN', 1, 'M', 1), mkSeg('KQ', 'NBO', 'ADD', '15JAN', 2, 'M', 1), mkSeg('ET', 'ADD', 'NBO', '20JAN', 0, 'M', 1)]),
    TRAIN2: base('TRAIN2', [a('SALAAD/HASSAN MR'), a('SALAAD/FARHIYO MRS'), { text: 'SALAAD/YUSUF MSTR*P-C08', type: 'CNN' }, { text: `I/SALAAD/AMAL MISS*${dobYearsAgo(1, now)}`, type: 'INF' }], [mkSeg('KQ', 'NBO', 'KGL', '20DEC', 0, 'Q', 3), mkSeg('WB', 'KGL', 'NBO', '30DEC', 0, 'Q', 3)]),
    TRAIN3: base('TRAIN3', [a('ABDI/AHMED MR')], [mkSeg('KQ', 'MBA', 'NBO', '20JAN', 0, 'M', 1), mkSeg('EK', 'NBO', 'DXB', '20JAN', 1, 'M', 1), mkSeg('EK', 'DXB', 'NBO', '30JAN', 0, 'M', 1), mkSeg('KQ', 'NBO', 'MBA', '30JAN', 2, 'M', 1)]),
  };
}
export const INFANT_DOB = (now = new Date()) => dobYearsAgo(1, now);

/* ---------- Level One lessons ---------- */
export interface Lesson { key: string; title: string; goal: string; steps: { hint: string; test: RegExp }[] }
const D = INFANT_DOB();
const fileSteps = (name = 'N.IBRAHIM/AMINA MS'): Lesson['steps'] => [
  { hint: `Name:  ${name}`, test: /^N\./ }, { hint: 'Phone:  P.NBOT*0722474205 YOUR NAME', test: /^P\./ }, { hint: 'Ticket limit:  T.T*', test: /^T\./ },
  { hint: 'Received from:  R.YOURNAME', test: /^R\./ }, { hint: 'End and retrieve:  ER  (status HK = confirmed)', test: /^ER$/ },
];
export const LESSONS: Lesson[] = [
  { key: 'codes', title: '1. Encode & decode', goal: 'Change names to codes (encode) and codes to names (decode) for city, airline and country.', steps: [
    { hint: 'City encode:  .CE NAIROBI', test: /^\.CE\s*[A-Z ]+$/ }, { hint: 'City decode:  .CD NBO', test: /^\.CD\s*[A-Z]{3}$/ },
    { hint: 'Airline encode:  .AE OMAN AIR', test: /^\.AE\s*[A-Z ]+$/ }, { hint: 'Airline decode:  .AD WY', test: /^\.AD\s*[A-Z0-9]{2}$/ },
    { hint: 'Land (country) encode:  .LE LIBYA', test: /^\.LE\s*[A-Z ]+$/ }, { hint: 'Land (country) decode:  .LD LY', test: /^\.LD\s*[A-Z]{2}$/ } ] },
  { key: 'avail', title: '2. Availability: direct & transit', goal: 'Direct = the origin\'s or destination\'s airline. Transit = out to out via the airline\'s home hub.', steps: [
    { hint: 'Direct, origin airline:  A20JANNBOADD*KQ', test: /^A\d{1,2}[A-Z]{3}NBOADD\*KQ$/ }, { hint: 'Direct, destination airline:  A20JANADDNBO*ET', test: /^A\d{1,2}[A-Z]{3}ADDNBO\*ET$/ },
    { hint: 'Transit via the airline hub:  A20JANNBOLHR*EK', test: /^A\d{1,2}[A-Z]{3}NBOLHR\*EK$/ },
    { hint: 'Next page:  MD   (then MU to go back)', test: /^MD$/ }, { hint: 'Previous page:  MU', test: /^MU$/ },
    { hint: 'No airline filter:  A20DECNBODXB  (only KQ and EK fly it direct)', test: /^A\d{1,2}[A-Z]{3}NBODXB$/ } ] },
  { key: 'fs', title: '3. Fare shopping', goal: 'Shop fares one way, roundtrip, multi-city and by cabin.', steps: [
    { hint: 'One way:  FSNBO20DECDXB+:USD', test: /^FSNBO\d{1,2}[A-Z]{3}DXB\+:USD$/ }, { hint: 'Roundtrip:  FSNBO20DECDXB30DECNBO+:USD', test: /^FSNBO\d{1,2}[A-Z]{3}DXB\d{1,2}[A-Z]{3}NBO\+:USD$/ },
    { hint: 'Two legs:  FSNBO20JANDXB30JANLHR+:USD', test: /^FSNBO\d{1,2}[A-Z]{3}DXB\d{1,2}[A-Z]{3}LHR\+:USD$/ },
    { hint: 'Business class:  FSNBO20JANLHR+:USD++-BUSNS', test: /^FS[A-Z]{3}\d{1,2}[A-Z]{3}[A-Z]{3}\+:USD\+\+-BUSNS$/ }, { hint: 'First class:  FSNBO20JANLHR+:USD++-FIRST', test: /\+\+-FIRST$/ } ] },
  { key: 'book', title: '4. Book from availability', goal: 'Itinerary, name, phone, ticket limit, received-from, ER. HK means confirmed.', steps: [
    { hint: 'Availability one way:  A20DECNBODXB*EK', test: /^A\d{1,2}[A-Z]{3}NBODXB\*EK$/ }, { hint: 'Select a seat: click a class (M5) or type 01M1', test: /^0\d[A-Z]\d{1,2}$/ },
    { hint: 'Display the PNR (clears the window):  *R', test: /^\*R$/ }, ...fileSteps(), { hint: 'Price it:  FQBB:USD', test: /^FQBB:USD$/ } ] },
  { key: 'bookfs', title: '5. Book from fare shopping', goal: 'Select a fare line and book it.', steps: [
<<<<<<< HEAD
    { hint: 'Roundtrip:  FSNBO20DECDXB30DECNBO+:USD', test: /^FS.*\+:USD$/ }, { hint: 'Select fare line 1 (click it or type S1)', test: /^S\d{1,2}$/ }, { hint: 'Display:  *R', test: /^\*R$/ }, ...fileSteps('N.HASSAN/FARAH MR') ] },
  { key: 'pax', title: '6. Adult, child & infant', goal: 'Adult above 11, child 03-11, infant 00-02. Fake names first, price, then swap in real names.', steps: [
    { hint: 'Fare shop 2 seats:  FS2NBO20DECKGL30DECNBO+:USD', test: /^FS2NBO.*KGL.*NBO\+:USD$/ }, { hint: 'Select fare line 1:  S1', test: /^S1$/ },
=======
    { hint: 'Roundtrip:  FSNBO20DECDXB30DECNBO+:USD', test: /^FS.*\+:USD$/ }, { hint: 'Book pricing option 1: click «BOOK» (or type S1)', test: /^S\d{1,2}$/ }, { hint: 'Display:  *R', test: /^\*R$/ }, ...fileSteps('N.HASSAN/FARAH MR') ] },
  { key: 'pax', title: '6. Adult, child & infant', goal: 'Adult above 11, child 03-11, infant 00-02. Fake names first, price, then swap in real names.', steps: [
    { hint: 'Fare shop 2 seats:  FS2NBO20DECKGL30DECNBO+:USD', test: /^FS2NBO.*KGL.*NBO\+:USD$/ }, { hint: 'Book pricing option 1: click «BOOK» or type S1', test: /^S1$/ },
>>>>>>> 8cc3182 (committed)
    { hint: 'Fake adult:  N.FAKE/ADULT MR', test: /^N\.[A-Z]+\/[A-Z ]+ MR$/ }, { hint: 'Fake child:  N.FAKE/CHILD MSTR*P-C09', test: /^N\..*\*P-C\d{2}$/ },
    { hint: `Fake infant:  N.I/FAKE/INFANT MSTR*${D}`, test: /^N\.I\/.*\*\d{2}[A-Z]{3}\d{2}$/ },
    { hint: 'Price:  FQBB:USD', test: /^FQBB:USD$/ }, { hint: 'Delete a fake name:  N1@', test: /^N\d@$/ }, { hint: 'Delete another:  N1@', test: /^N\d@$/ }, { hint: 'Delete the last:  N1@', test: /^N\d@$/ },
    { hint: 'Real adult:  N.MOHAMED/ALI HASSAN MR', test: /^N\.[A-Z]+\/[A-Z ]+ MR$/ }, { hint: 'Real child:  N.MOHAMED/ZAINAB MISS*P-C09', test: /^N\..*\*P-C\d{2}$/ },
    { hint: `Real infant:  N.I/MOHAMED/SALMA MISS*${D}`, test: /^N\.I\/.*\*\d{2}[A-Z]{3}\d{2}$/ }, { hint: 'Phone:  P.NBOT*0722474205 YOUR NAME', test: /^P\./ }, { hint: 'Ticket limit:  T.T*', test: /^T\./ }, { hint: 'Received from:  R.YOURNAME', test: /^R\./ }, { hint: 'ER', test: /^ER$/ } ] },
  { key: 'retrieve', title: '7. Retrieve, change & cancel', goal: 'Retrieve by surname, reference or Recent PNRs. IR ignores changes. A saved change needs R.NAME and ER. Practice record: TRAIN1 (4 segments).', steps: [
    { hint: 'By surname:  *-OMAR', test: /^\*-[A-Z]+$/ }, { hint: 'By reference number:  *TRAIN1', test: /^\*[A-Z0-9]{6}$/ }, { hint: 'Ignore and redisplay:  IR', test: /^IR$/ },
    { hint: 'Cancel one part:  X2', test: /^X2$/ }, { hint: 'Undo it (ignore and redisplay):  IR', test: /^IR$/ },
    { hint: 'Cancel parts 3 and 4:  X3.4', test: /^X3\.4$/ }, { hint: 'Undo:  IR', test: /^IR$/ },
    { hint: 'Cancel parts 2 to 4:  X2-4', test: /^X2-4$/ }, { hint: 'Undo:  IR', test: /^IR$/ },
    { hint: 'Cancel all itineraries:  XI', test: /^XI$/ }, { hint: 'Received from:  R.YOURNAME', test: /^R\./ }, { hint: 'ER  (it warns that nothing is left)', test: /^ER$/ }, { hint: 'ER again to confirm the cancellation', test: /^ER$/ } ] },
  { key: 'afterhk', title: '8. After HK: *FF, *NP, *SI', goal: 'File the fare (*FF), suppress it on the shared itinerary (*NP), add passport, mobile and email (*SI). Practice record: TRAIN3.', steps: [
    { hint: 'Retrieve:  *TRAIN3', test: /^\*[A-Z0-9]{6}$/ }, { hint: 'Ignore and redisplay:  IR', test: /^IR$/ }, { hint: 'Price best buy:  FQBB:USD  (it asks to rebook)', test: /^FQBB:USD$/ },
    { hint: 'Rebook and store the fare:  FQBBK   (NO REBOOK would be FQ:USD)', test: /^FQBBK$/ }, { hint: 'R.YOURNAME', test: /^R\./ }, { hint: 'ER', test: /^ER$/ }, { hint: 'Check the filed fare:  *FF  (G = guaranteed)', test: /^\*FF$/ },
    { hint: 'IR', test: /^IR$/ }, { hint: 'Suppress the fare:  NP.VIEWTRIPITIN', test: /^NP\.VIEWTRIPITIN$/ }, { hint: 'R.YOURNAME', test: /^R\./ }, { hint: 'ER', test: /^ER$/ }, { hint: 'Check:  *NP', test: /^\*NP$/ },
<<<<<<< HEAD
    { hint: 'IR', test: /^IR$/ }, { hint: 'Menu PNR > Edit special service (button in the PNR viewer): passport, mobile, email', test: /^PNR>SSR$/ }, { hint: 'R.YOURNAME', test: /^R\./ }, { hint: 'ER', test: /^ER$/ }, { hint: 'Check:  *SI', test: /^\*SI$/ } ] },
  { key: 'issue', title: '9. Issue as a non-IATA agent', goal: 'You cannot issue yourself: queue the PNR to the IATA agent, call them, confirm and share. Practice record: TRAIN4 (already has *FF, *NP, *SI).', steps: [
    { hint: 'Retrieve:  *TRAIN4', test: /^\*[A-Z0-9]{6}$/ }, { hint: 'IR', test: /^IR$/ }, { hint: 'Queue to the IATA agent:  QEB/2GCK', test: /^QEB\/[A-Z0-9]{2,6}/ },
    { hint: 'Call the IATA agent: press "IATA agent desk" in the PNR viewer', test: /^IATA>ISSUE$/ }, { hint: 'Confirm it is issued:  IR', test: /^IR$/ }, { hint: 'Ticket information:  *HTI', test: /^\*HTI$/ }, { hint: 'E-ticket:  *HTE', test: /^\*HTE$/ },
    { hint: 'Share to print or save: press "Share / print" in the PNR viewer', test: /^SHARE>PRINT$/ } ] },
=======
    { hint: 'IR', test: /^IR$/ }, { hint: 'PNR viewer toolbar: pencil icon = Edit special service (passport, mobile, email)', test: /^PNR>SSR$/ }, { hint: 'R.YOURNAME', test: /^R\./ }, { hint: 'ER', test: /^ER$/ }, { hint: 'Check:  *SI', test: /^\*SI$/ } ] },
  { key: 'issue', title: '9. Issue as a non-IATA agent', goal: 'You cannot issue yourself: queue the PNR to the IATA agent, call them, confirm and share. Practice record: TRAIN4 (already has *FF, *NP, *SI).', steps: [
    { hint: 'Retrieve:  *TRAIN4', test: /^\*[A-Z0-9]{6}$/ }, { hint: 'IR', test: /^IR$/ }, { hint: 'Queue to the IATA agent:  QEB/2GCK', test: /^QEB\/[A-Z0-9]{2,6}/ },
    { hint: 'Call the IATA agent: PNR viewer menu (three dots) > IATA agent desk', test: /^IATA>ISSUE$/ }, { hint: 'Confirm it is issued:  IR', test: /^IR$/ }, { hint: 'Ticket information:  *HTI', test: /^\*HTI$/ }, { hint: 'E-ticket:  *HTE', test: /^\*HTE$/ },
    { hint: 'Share to print or save: share icon in the PNR viewer', test: /^SHARE>PRINT$/ } ] },
>>>>>>> 8cc3182 (committed)
  { key: 'divide', title: '10. Divide a booking', goal: 'Separate passengers who travel together. Practice record: TRAIN2 (2 adults, 1 child, 1 infant).', steps: [
    { hint: 'Retrieve:  *TRAIN2', test: /^\*[A-Z0-9]{6}$/ }, { hint: 'IR', test: /^IR$/ }, { hint: 'Divide passenger 1:  DP1', test: /^DP1$/ }, { hint: 'R.YOURNAME', test: /^R\./ },
    { hint: 'File the divided record:  F', test: /^F$/ }, { hint: 'R.YOURNAME', test: /^R\./ }, { hint: 'ER', test: /^ER$/ }, { hint: 'ER again to confirm', test: /^ER$/ }, { hint: 'Divide data:  *DV', test: /^\*DV$/ } ] },
  { key: 'cabins', title: '11. Pricing: classes & segments', goal: 'FQBB prices the lowest class, FQ prices as booked, FQBBK rebooks. Price connections by segment.', steps: [
    { hint: 'Retrieve the practice record:  *TRAIN3', test: /^\*[A-Z0-9]{6}$/ }, { hint: 'As booked:  FQ:USD', test: /^FQ:USD$/ }, { hint: 'Best buy:  FQBB:USD', test: /^FQBB:USD$/ },
    { hint: 'Segments 1 and 4 (KQ):  FQBBS1.4:USD', test: /^FQBBS1\.4:USD$/ }, { hint: 'Segments 2 and 3 (EK):  FQBBS2.3:USD', test: /^FQBBS2\.3:USD$/ }, { hint: 'Passenger 1 only:  FQ:USD/P1', test: /^FQ:USD\/P1$/ } ] },
];
