export type Invoice = { id: number; number: string | null; period: string | null; issue_date: string; due_date: string | null; rent: number; food: number; electricity: number; other: number; other_note: string | null;
  discount: number; late_fee: number; total: number; paid: number; balance: number; status: string; status_label: string };
