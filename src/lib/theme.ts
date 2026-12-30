// Smart Service web design tokens (public/assets/cohost.css). Swap here when the app design arrives.
export const C = {
  navy9: '#0b1029', navy8: '#131a3d', navy7: '#1d2652', navy6: '#2a3570', navy50: '#eef1f9', navy100: '#dfe4f3',
  red: '#d3122f', redD: '#ad0d26', red50: '#fff1f3',
  yel: '#f7b500', yel50: '#fff8e5',
  ink: '#0e1430', ink2: '#39405e', mute: '#6a7090', line: '#e6e8f0', line2: '#d6dae6',
  bg: '#f4f2fb', card: '#ffffff',
  ok: '#0f8a48', ok50: '#e8f8ef', warn: '#b45309', warn50: '#fff6e6', bad: '#c81e1e', bad50: '#fff0f0', info: '#2450c9', info50: '#eef3ff',
};
export const R = { card: 18, s: 12 };

/** Bright colours: each section of the app has its own (fg = icon / text, bg = soft tint, g = gradient). */
export const P = {
  red:    { fg: '#e11d48', bg: '#ffe4ea', g: ['#ff4d6d', '#d3122f'] },
  orange: { fg: '#ea580c', bg: '#ffedd5', g: ['#ff9a3c', '#f2541b'] },
  amber:  { fg: '#b45309', bg: '#fef3c7', g: ['#fbbf24', '#f59e0b'] },
  green:  { fg: '#059669', bg: '#d1fae5', g: ['#34d399', '#059669'] },
  teal:   { fg: '#0d9488', bg: '#ccfbf1', g: ['#2dd4bf', '#0f8f86'] },
  sky:    { fg: '#0284c7', bg: '#e0f2fe', g: ['#38bdf8', '#0369a1'] },
  blue:   { fg: '#2563eb', bg: '#dbeafe', g: ['#60a5fa', '#2450c9'] },
  violet: { fg: '#7c3aed', bg: '#ede9fe', g: ['#a78bfa', '#6d28d9'] },
  pink:   { fg: '#db2777', bg: '#fce7f3', g: ['#f472b6', '#be185d'] },
  navy:   { fg: '#1d2652', bg: '#e0e5f5', g: ['#2a3570', '#0b1029'] },
} as const;
export type Hue = keyof typeof P;
/** The app's hero gradient (navy → violet → red), used on the top cards. */
export const HERO = ['#141c48', '#4b2a8a', '#c8174a'] as const;

/** One colour per booking platform, the same everywhere (rows, calendar bars, chips). */
export const platformHue = (p?: string | null): Hue => {
  const k = String(p || '').toLowerCase();
  if (k === 'triparro') return 'red';
  if (k === 'resort') return 'amber';
  if (k.includes('airbnb')) return 'pink';
  if (k.includes('booking')) return 'blue';
  if (k.includes('agoda')) return 'violet';
  if (k.includes('mmt') || k.includes('makemytrip') || k.includes('goibibo')) return 'orange';
  if (k.includes('block')) return 'navy';
  return 'teal';
};
export const tone: Record<string, [string, string]> = {
  ok: [C.ok50, C.ok], warn: [C.warn50, C.warn], bad: [C.bad50, C.bad], info: [C.info50, C.info], muted: [C.navy50, C.ink2], ind: [C.navy100, C.navy7], yel: [C.yel50, '#8a5a00'],
};

export const inr = (n: number | null | undefined, dp = 0) =>
  n === null || n === undefined || isNaN(Number(n)) ? '—'
    : '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = (s?: string | null) => {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(s);
  if (!m) return null;
  return s.length > 10 && /[zZ]|[+-]\d{2}:?\d{2}$/.test(s) ? new Date(s) : new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
};
export const dshort = (s?: string | null, withDay = false) => {
  const d = parse(s);
  return d ? `${withDay ? DAY[d.getDay()] + ', ' : ''}${d.getDate()} ${MON[d.getMonth()]}` : '—';
};
export const dlong = (s?: string | null) => { const d = parse(s); return d ? `${DAY[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}` : '—'; };
export const dtime = (s?: string | null) => {
  const d = parse(s);
  if (!d) return '—';
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MON[d.getMonth()]}, ${((h + 11) % 12) + 1}:${m} ${h < 12 ? 'AM' : 'PM'}`;
};
export const monthName = (p: string) => { const [y, m] = p.split('-'); return `${MON[+m - 1]} ${y}`; };
