import RazorpayCheckout from 'react-native-razorpay';
import { api } from './api';
import { C } from './theme';

export type PayResult = { ok: true; message: string; data: any } | { ok: false; cancelled?: boolean; message: string };

/**
 * Razorpay's own checkout (UPI apps, cards, net banking, wallets) inside the app.
 * 1. Smart Service makes the Razorpay order (amount from Smart Service / TripArro, never from the app).
 * 2. The customer pays in Razorpay's screen.
 * 3. Smart Service checks Razorpay's signature and the amount with Razorpay, then records the payment.
 */
export async function payWithRazorpay(orderPath: string, donePath: string): Promise<PayResult> {
  let o: any;
  try { o = await api(orderPath, { body: {} }); } catch (e: any) { return { ok: false, message: e.message }; }
  let r: any;
  try {
    r = await RazorpayCheckout.open({
      key: o.key, order_id: o.order_id, amount: o.amount, currency: o.currency || 'INR', name: o.name || 'TripArro', description: o.description || '',
      prefill: { name: o.prefill?.name || '', email: o.prefill?.email || '', contact: o.prefill?.contact || '' },
      theme: { color: C.red }, retry: { enabled: true, max_count: 3 },
    } as any);
  } catch (e: any) {
    const code = e?.code ?? e?.error?.code;
    const desc = e?.description || e?.error?.description;
    const cancelled = code === 0 || code === 2 || /cancel/i.test(String(desc || ''));
    return { ok: false, cancelled, message: cancelled ? 'Payment cancelled. Nothing was charged.' : desc || 'The payment did not go through.' };
  }
  try {
    const done = await api<any>(donePath, { body: { razorpay_payment_id: r.razorpay_payment_id, razorpay_order_id: r.razorpay_order_id, razorpay_signature: r.razorpay_signature } });
    return { ok: true, message: done.message, data: done };
  } catch (e: any) {
    return { ok: false, message: `${e.message} (payment ${r.razorpay_payment_id})` };
  }
}
