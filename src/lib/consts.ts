export const STAGE_TONE: Record<string, string> = { new: 'ind', contacted: 'muted', interested: 'yel', follow_up: 'warn', booked: 'ok', lost: 'bad' };
export const STATUS_TONE: Record<string, string> = { due: 'warn', part: 'info', paid: 'ok', overdue: 'bad', void: 'muted', refunded: 'muted',
  open: 'bad', assigned: 'info', progress: 'warn', done: 'ok', closed: 'muted',
  placed: 'yel', accepted: 'info', ready: 'warn', delivered: 'ok', rejected: 'bad', cancelled: 'muted', active: 'ok', notice: 'warn', suspended: 'bad', left: 'muted' };
export const MEALS: Record<string, [string, string]> = { breakfast: ['Breakfast', '🍳'], lunch: ['Lunch', '🍛'], snacks: ['Snacks & tea', '☕'], dinner: ['Dinner', '🍲'] };
