export type PayResult = { ok: true; message: string; data: any } | { ok: false; cancelled?: boolean; message: string };
export function payWithRazorpay(orderPath: string, donePath: string): Promise<PayResult>;
