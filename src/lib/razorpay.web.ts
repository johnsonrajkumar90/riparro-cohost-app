export type PayResult = { ok: true; message: string; data: any } | { ok: false; cancelled?: boolean; message: string };
// Web build (testing only): Razorpay's checkout runs in the phone app. The order step still runs, so errors show.
import { api } from './api';
export async function payWithRazorpay(orderPath: string, _donePath: string): Promise<PayResult> {
  try { await api(orderPath, { body: {} }); } catch (e: any) { return { ok: false, message: e.message }; }
  return { ok: false, message: 'Pay in the Android or iPhone app — Razorpay opens there.' };
}
