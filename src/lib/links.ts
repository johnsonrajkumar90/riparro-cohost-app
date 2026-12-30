// A Smart Service website address (from an alert) → the app screen that shows the same thing. Unknown pages open the home tab.
export function appRoute(url?: string | null): string {
  if (!url) return '/';
  let path = url;
  try { path = new URL(url, 'https://manage.triparro.com').pathname; } catch {}
  let m: RegExpExecArray | null;
  if ((m = /^\/bookings\/(triparro|resort)\/(\d+)/.exec(path))) return `/booking/${m[1]}/${m[2]}`;
  if ((m = /^\/enquiries\/(\d+)/.exec(path))) return `/enquiry/${m[1]}`;
  if (path.startsWith('/enquiries')) return '/enquiries';
  if (path.startsWith('/bookings')) return '/bookings';
  if (path.startsWith('/finance') || path.startsWith('/bills')) return '/finance';
  if ((m = /^\/pg\/residents\/(\d+)/.exec(path))) return `/pg/resident/${m[1]}`;
  if ((m = /^\/pg\/invoices\/(\d+)/.exec(path))) return `/pg/invoice/${m[1]}`;
  if (path.startsWith('/pg/food-orders') || path.startsWith('/pg/food/orders')) return '/pg/food-orders';
  if (path.startsWith('/pg/food/kitchen')) return '/pg/kitchen';
  if (path.startsWith('/pg/complaints')) return '/pg/complaints';
  if (path.startsWith('/pg/rent')) return '/pg/rent';
  if (path.startsWith('/pg/residents')) return '/pg/residents';
  if (path.startsWith('/pg')) return '/pg';
  return '/';
}
