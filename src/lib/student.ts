import { useLoad } from './useLoad';
import { Invoice } from './types-student';

export type StudentHome = {
  me: { name: string; status: string; status_label: string; room: string | null; bed: string | null; floor: string | null; room_type: string | null; rent: number; deposit: number; deposit_paid: number; credit: number;
    move_in: string | null; leaving_on: string | null; notice_on: string | null; moveout_request_on: string | null; moveout_reason: string | null; food_plan: string | null; on_triparro: boolean };
  pg: { id: number; title: string; location: string; phone: string | null; gate_closes: string | null; rules: string; upi: string | null };
  due: number; open: Invoice[]; invoices: Invoice[];
  payments: { id: number; receipt_no: string; amount: number; method: string; kind: string; paid_on: string; reference: string | null }[];
  claims: { id: number; invoice_id: number; amount: number; method: string; reference: string; paid_on: string; status: 'pending' | 'verified' | 'rejected'; note: string | null }[];
  complaints: { id: number; title: string; category: string; category_label: string; status: string; status_label: string; details: string | null; created_at: string }[];
  leaves: { id: number; from: string; to: string; reason: string; skip_meals: boolean }[];
  skips: { date: string; meal: string }[];
  notices: { id: number; title: string; body: string; created_at: string }[];
  categories: Record<string, string>;
};
export type Dish = { id: number; name: string; description: string | null; diet: 'veg' | 'egg' | 'nonveg' | null; price: number; photo: string | null };
export type Menu = { food_plan: string | null; has_menu: boolean; days: { date: string; meals: Record<string, Dish[]> }[] };

export const useStudent = () => useLoad<StudentHome>('/student');
export const MEAL_NAME: Record<string, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snacks: 'Snacks' };
export const DIET: Record<string, [string, string]> = { veg: ['Veg', '#16a34a'], egg: ['Egg', '#d97706'], nonveg: ['Non-veg', '#dc2626'] };
