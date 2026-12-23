/**
 * Formatting for money, quantities and dates. The API sends money as decimal text with two
 * places ("529080.00"); it is never turned into a floating-point number here. Sums run in paise
 * with BigInt. Dates are shown in IST (UTC+5:30, no daylight saving), computed without Intl so
 * output is the same on every device.
 */

const MONEY = /^(-?)(\d+)(?:\.(\d{1,2}))?$/;

/** Indian digit grouping of a string of digits: 529080 -> 5,29,080 ; 12345678 -> 1,23,45,678 */
export function groupIndian(digits: string): string {
  const clean = digits.replace(/^0+(?=\d)/, '');
  if (clean.length <= 3) return clean;
  const last3 = clean.slice(-3);
  let rest = clean.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return `${parts.join(',')},${last3}`;
}

/** "529080.00" -> "5,29,080.00" (no symbol). Returns null for text that is not a money amount. */
export function formatAmount(text: string | number | null | undefined): string | null {
  if (text === null || text === undefined) return null;
  const m = MONEY.exec(String(text).trim());
  if (!m) return null;
  const [, sign, int = '0', frac = ''] = m;
  const isZero = /^0+$/.test(int) && /^0*$/.test(frac);
  return `${sign && !isZero ? '−' : ''}${groupIndian(int)}.${frac.padEnd(2, '0')}`;
}

/** "529080.00" -> "₹5,29,080.00"; unknown input -> "–" */
export function formatRupees(text: string | number | null | undefined): string {
  const a = formatAmount(text);
  if (a === null) return '–';
  return a.startsWith('−') ? `−₹${a.slice(1)}` : `₹${a}`;
}

/** "1200.5" -> 120050n paise. Throws on text that is not a money amount. */
export function toPaise(text: string | number): bigint {
  const m = MONEY.exec(String(text).trim());
  if (!m) throw new Error(`Not a money amount: ${String(text)}`);
  const [, sign, int = '0', frac = ''] = m;
  const p = BigInt(int) * 100n + BigInt(frac.padEnd(2, '0') || '0');
  return sign ? -p : p;
}

/** 120050n -> "1200.50" */
export function paiseToText(paise: bigint): string {
  const neg = paise < 0n;
  const abs = neg ? -paise : paise;
  const int = abs / 100n;
  const frac = (abs % 100n).toString().padStart(2, '0');
  return `${neg ? '-' : ''}${int.toString()}.${frac}`;
}

/** Sum of money texts, exact: ["0.10","0.20"] -> "0.30" */
export function sumMoney(texts: Array<string | number>): string {
  return paiseToText(texts.reduce<bigint>((sum, t) => sum + toPaise(t), 0n));
}

/** "5.00" -> "5%", "12.50" -> "12.5%" */
export function formatPercent(text: string | number | null | undefined): string {
  const a = formatAmount(text);
  if (a === null) return '–';
  return `${a.replace(/,/g, '').replace(/\.?0+$/, '')}%`;
}

/** Whole numbers with Indian grouping: 150000 -> "1,50,000" */
export function formatCount(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '–';
  const s = Math.trunc(Math.abs(n)).toString();
  return `${n < 0 ? '−' : ''}${groupIndian(s)}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const IST_OFFSET_MS = 330 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, '0');

/** Calendar date "2027-06-30" -> "30 Jun 2027" (no time zone shift: it is a date, not a moment). */
export function formatDate(dateOnly: string | null | undefined): string {
  if (!dateOnly) return '–';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateOnly);
  if (!m) return '–';
  const [, y, mo, d] = m;
  const month = MONTHS[Number(mo) - 1];
  return month ? `${Number(d)} ${month} ${y}` : '–';
}

function istParts(iso: string) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  const d = new Date(t + IST_OFFSET_MS);
  return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
}

/** UTC moment -> IST "18 Dec 2026, 16:00" */
export function formatDateTimeIST(iso: string | null | undefined): string {
  if (!iso) return '–';
  const p = istParts(iso);
  if (!p) return '–';
  return `${p.d} ${MONTHS[p.mo]} ${p.y}, ${pad(p.h)}:${pad(p.mi)}`;
}

/** UTC moment -> IST calendar date "2026-12-20" (used for "today" headings). */
export function istDateKey(iso: string): string {
  const p = istParts(iso);
  return p ? `${p.y}-${pad(p.mo + 1)}-${pad(p.d)}` : '';
}

/** UTC moment -> IST time "10:45" */
export function formatTimeIST(iso: string | null | undefined): string {
  if (!iso) return '–';
  const p = istParts(iso);
  return p ? `${pad(p.h)}:${pad(p.mi)}` : '–';
}

/** "1 item", "3 items", "1,200 items" */
export function itemCount(n: number): string {
  return `${formatCount(n)} ${n === 1 ? 'item' : 'items'}`;
}
