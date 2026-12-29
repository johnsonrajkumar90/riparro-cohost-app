// Co host web design tokens (public/assets/cohost.css). Swap here when the app design arrives.
export const C = {
  navy9: '#0b1029', navy8: '#131a3d', navy7: '#1d2652', navy6: '#2a3570', navy50: '#eef1f9', navy100: '#dfe4f3',
  red: '#d3122f', redD: '#ad0d26', red50: '#fff1f3',
  yel: '#f7b500', yel50: '#fff8e5',
  ink: '#0e1430', ink2: '#39405e', mute: '#6a7090', line: '#e6e8f0', line2: '#d6dae6',
  bg: '#f3f5f9', card: '#ffffff',
  ok: '#0f8a48', ok50: '#e8f8ef', warn: '#b45309', warn50: '#fff6e6', bad: '#c81e1e', bad50: '#fff0f0', info: '#2450c9', info50: '#eef3ff',
};
export const R = { card: 16, s: 11 };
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
