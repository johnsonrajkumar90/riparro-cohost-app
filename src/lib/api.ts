import Constants from 'expo-constants';
import { store } from './store';

const fromConfig = (Constants.expoConfig?.extra as any)?.apiUrl as string | undefined;
export const SITE = (process.env.EXPO_PUBLIC_API_URL || fromConfig || 'https://manage.triparro.com').replace(/\/$/, '');

let token: string | null = null;
let onSignedOut: (() => void) | null = null;
export const setToken = (t: string | null) => { token = t; };
export const getToken = () => token;
export const loadToken = async () => (token = await store.get('cohost.token'));
export const listenSignedOut = (fn: () => void) => { onSignedOut = fn; };

export class ApiError extends Error {
  status: number; errors?: Record<string, string[]>;
  constructor(msg: string, status: number, errors?: Record<string, string[]>) { super(msg); this.status = status; this.errors = errors; }
}

export async function api<T = any>(path: string, opt: { method?: string; body?: any; query?: Record<string, any> } = {}): Promise<T> {
  const q = opt.query ? Object.entries(opt.query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&') : '';
  const isForm = typeof FormData !== 'undefined' && opt.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${SITE}/api/app${path}${q ? (path.includes('?') ? '&' : '?') + q : ''}`, {
      method: opt.method || (opt.body ? 'POST' : 'GET'),
      // FormData (a file upload) sets its own Content-Type with the boundary
      headers: { Accept: 'application/json', ...(isForm ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: opt.body ? (isForm ? opt.body : JSON.stringify(opt.body)) : undefined,
    });
  } catch {
    throw new ApiError('No internet connection, or Smart Service can\'t be reached. Try again.', 0);
  }
  let data: any = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok) {
    if (res.status === 401 && path !== '/login') { onSignedOut?.(); }
    const msg = data?.message || (res.status === 429 ? 'Too many tries. Please wait a minute.' : res.status >= 500 ? 'Something went wrong on Smart Service. Please try again.' : 'Something went wrong.');
    throw new ApiError(msg, res.status, data?.errors);
  }
  return data as T;
}
