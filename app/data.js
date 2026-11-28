// Hearth data: the seed household, the store (localStorage), and month helpers.
// Every figure is the household's own record. Spending is always computed from
// the transactions list, so the budget table and the ledger can never disagree.

export const HOUSEHOLD = 'The Hartono Household';
export const MONTH = '2026-11'; // the month the site opens on
export const STORAGE_KEY = 'hearth-budget-v1';

export const ACCOUNTS = [
  { id: 'checking', name: 'Main Checking', balance: 4820.5 },
  { id: 'savings', name: 'Joint Savings', balance: 12540.0 },
  { id: 'cash', name: 'Cash Wallet', balance: 186.25 },
];

export const CATEGORY_GROUPS = [
  {
    id: 'housing', name: 'Housing', categories: [
      { id: 'rent', name: 'Rent', budgeted: 1450 },
      { id: 'utilities', name: 'Utilities', budgeted: 185 },
      { id: 'internet', name: 'Internet', budgeted: 65 },
      { id: 'upkeep', name: 'Home upkeep', budgeted: 100 },
    ],
  },
  {
    id: 'food', name: 'Food', categories: [
      { id: 'groceries', name: 'Groceries', budgeted: 520 },
      { id: 'dining', name: 'Dining out', budgeted: 160 },
      { id: 'coffee', name: 'Coffee & snacks', budgeted: 50 },
    ],
  },
  {
    id: 'transport', name: 'Transport', categories: [
      { id: 'fuel', name: 'Fuel', budgeted: 150 },
      { id: 'transit', name: 'Transit passes', budgeted: 85 },
      { id: 'insurance', name: 'Car insurance', budgeted: 110 },
      { id: 'car', name: 'Car upkeep', budgeted: 65 },
    ],
  },
  {
    id: 'living', name: 'Living', categories: [
      { id: 'phone', name: 'Phone', budgeted: 95 },
      { id: 'clothing', name: 'Clothing', budgeted: 110 },
      { id: 'health', name: 'Health & pharmacy', budgeted: 130 },
      { id: 'supplies', name: 'Household supplies', budgeted: 85 },
    ],
  },
  {
    id: 'fun', name: 'Fun', categories: [
      { id: 'streaming', name: 'Streaming', budgeted: 42 },
      { id: 'hobbies', name: 'Hobbies', budgeted: 75 },
      { id: 'gifts', name: 'Gifts', budgeted: 90 },
      { id: 'outings', name: 'Weekend outings', budgeted: 110 },
    ],
  },
  {
    id: 'family', name: 'Family & giving', categories: [
      { id: 'giving', name: 'Giving', budgeted: 120 },
      { id: 'kids', name: 'Kids activities', budgeted: 200 },
      { id: 'school', name: 'School supplies', budgeted: 60 },
    ],
  },
  {
    id: 'savings', name: 'Savings', categories: [
      { id: 'emergency', name: 'Emergency fund', budgeted: 450 },
      { id: 'holiday', name: 'Holiday trip', budgeted: 280 },
      { id: 'laptop', name: 'New laptop', budgeted: 150 },
      { id: 'debt', name: 'Extra debt payment', budgeted: 263 },
    ],
  },
];

// Category goals: what each envelope is saving toward, per month.
export const CATEGORY_GOALS = {
  emergency: 'Build 6 months of expenses',
  holiday: 'Beach trip in July 2027',
  laptop: 'Replace the 2019 laptop',
  rent: 'Keep housing under 30% of income',
  groceries: 'Cook at home 5 nights a week',
};

export const INCOME = [
  { id: 'inc-rina', date: '2026-11-01', payee: 'Rina — salary', amount: 3000 },
  { id: 'inc-dimas', date: '2026-11-01', payee: 'Dimas — salary', amount: 2200 },
];

// November transactions so far (the month is in progress). Amounts are expenses;
// income rows live in INCOME above. IDs are stable so edits survive reloads.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', payee: 'City Rentals', category: 'rent', account: 'checking', amount: 1450, note: 'November rent' },
  { id: 't02', date: '2026-11-02', payee: 'Green Mart', category: 'groceries', account: 'checking', amount: 86.4, note: 'Weekly shop' },
  { id: 't03', date: '2026-11-03', payee: 'City Power', category: 'utilities', account: 'checking', amount: 92.15, note: 'Electricity' },
  { id: 't04', date: '2026-11-04', payee: 'Metro Fuel', category: 'fuel', account: 'checking', amount: 48.2, note: '' },
  { id: 't05', date: '2026-11-05', payee: 'Northlink Internet', category: 'internet', account: 'checking', amount: 65, note: '' },
  { id: 't06', date: '2026-11-06', payee: 'Green Mart', category: 'groceries', account: 'checking', amount: 74.9, note: '' },
  { id: 't07', date: '2026-11-07', payee: 'Sunny Side Cafe', category: 'dining', account: 'cash', amount: 38.5, note: 'Saturday lunch' },
  { id: 't08', date: '2026-11-08', payee: 'City Pharmacy', category: 'health', account: 'checking', amount: 42.3, note: 'Vitamins' },
  { id: 't09', date: '2026-11-09', payee: 'Bean & Leaf', category: 'coffee', account: 'cash', amount: 12.75, note: '' },
  { id: 't10', date: '2026-11-10', payee: 'Metro Transit', category: 'transit', account: 'checking', amount: 85, note: 'Monthly passes' },
  { id: 't11', date: '2026-11-11', payee: 'Green Mart', category: 'groceries', account: 'checking', amount: 91.2, note: 'Weekly shop' },
  { id: 't12', date: '2026-11-12', payee: 'Bright Mobile', category: 'phone', account: 'checking', amount: 95, note: 'Two lines' },
  { id: 't13', date: '2026-11-13', payee: 'FixIt Hardware', category: 'upkeep', account: 'checking', amount: 34.6, note: 'Tap washer' },
  { id: 't14', date: '2026-11-14', payee: 'Noodle House', category: 'dining', account: 'cash', amount: 46.8, note: 'Family dinner' },
  { id: 't15', date: '2026-11-15', payee: 'StreamBox', category: 'streaming', account: 'checking', amount: 15.99, note: '' },
  { id: 't16', date: '2026-11-15', payee: 'PlayStream', category: 'streaming', account: 'checking', amount: 12.99, note: '' },
  { id: 't17', date: '2026-11-16', payee: 'Green Mart', category: 'groceries', account: 'checking', amount: 68.35, note: '' },
  { id: 't18', date: '2026-11-17', payee: 'Metro Fuel', category: 'fuel', account: 'checking', amount: 52.4, note: '' },
  { id: 't19', date: '2026-11-18', payee: 'Kids Art Studio', category: 'kids', account: 'checking', amount: 120, note: 'November classes' },
  { id: 't20', date: '2026-11-19', payee: 'City Water', category: 'utilities', account: 'checking', amount: 41.5, note: '' },
  { id: 't21', date: '2026-11-20', payee: 'Green Mart', category: 'groceries', account: 'checking', amount: 83.1, note: 'Weekly shop' },
  { id: 't22', date: '2026-11-21', payee: 'Trail Books', category: 'hobbies', account: 'checking', amount: 27.5, note: 'Two paperbacks' },
  { id: 't23', date: '2026-11-22', payee: 'Sunny Side Cafe', category: 'dining', account: 'cash', amount: 29.4, note: 'Breakfast' },
  { id: 't24', date: '2026-11-23', payee: 'Care Clinic', category: 'health', account: 'checking', amount: 65, note: 'Check-up copay' },
  { id: 't25', date: '2026-11-24', payee: 'Corner Store', category: 'supplies', account: 'cash', amount: 38.9, note: 'Cleaning supplies' },
  { id: 't26', date: '2026-11-24', payee: 'Green Mart', category: 'groceries', account: 'checking', amount: 57.65, note: '' },
  { id: 't27', date: '2026-11-25', payee: 'SafeDrive Insurance', category: 'insurance', account: 'checking', amount: 110, note: 'Monthly premium' },
  { id: 't28', date: '2026-11-25', payee: 'Community Fund', category: 'giving', account: 'checking', amount: 60, note: 'Monthly donation' },
];

export const BILLS = [
  { id: 'b01', name: 'Rent — City Rentals', amount: 1450, dueDay: 1, paid: true, category: 'rent', account: 'checking' },
  { id: 'b02', name: 'Internet — Northlink', amount: 65, dueDay: 5, paid: true, category: 'internet', account: 'checking' },
  { id: 'b03', name: 'Phone — Bright Mobile', amount: 95, dueDay: 12, paid: true, category: 'phone', account: 'checking' },
  { id: 'b04', name: 'Electricity — City Power', amount: 92.15, dueDay: 15, paid: true, category: 'utilities', account: 'checking' },
  { id: 'b05', name: 'Water — City Water', amount: 41.5, dueDay: 18, paid: true, category: 'utilities', account: 'checking' },
  { id: 'b06', name: 'Car insurance — SafeDrive', amount: 110, dueDay: 22, paid: true, category: 'insurance', account: 'checking' },
  { id: 'b07', name: 'Streaming — StreamBox', amount: 15.99, dueDay: 25, paid: false, category: 'streaming', account: 'checking' },
  { id: 'b08', name: 'Gym — FitLife', amount: 35, dueDay: 28, paid: false, category: 'health', account: 'checking' },
  { id: 'b09', name: 'Transit passes — Metro', amount: 85, dueDay: 10, paid: true, category: 'transit', account: 'checking' },
];

export const GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 6000, saved: 4350, targetDate: '2027-06-30', note: 'Six months of essential expenses, kept in Joint Savings.' },
  { id: 'g02', name: 'Holiday trip', target: 2400, saved: 1680, targetDate: '2027-07-01', note: 'A week at the beach with the kids next summer.' },
  { id: 'g03', name: 'New laptop', target: 1200, saved: 750, targetDate: '2027-03-31', note: 'Replace the 2019 laptop before it gives up.' },
  { id: 'g04', name: 'House down payment', target: 25000, saved: 8200, targetDate: '2029-01-01', note: 'The long one — a little every month adds up.' },
];

// Past months, for the Reports page (income vs expenses over time).
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 5200, expenses: 4680 },
  { month: '2026-07', income: 5200, expenses: 4915 },
  { month: '2026-08', income: 5350, expenses: 4740 },
  { month: '2026-09', income: 5200, expenses: 5025 },
  { month: '2026-10', income: 5200, expenses: 4870 },
];

export function seedState() {
  return {
    month: MONTH,
    budgets: Object.fromEntries(
      CATEGORY_GROUPS.flatMap((g) => g.categories.map((c) => [c.id, c.budgeted])),
    ),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    income: INCOME.map((i) => ({ ...i })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    accounts: ACCOUNTS.map((a) => ({ ...a })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep working in memory */ }
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

// --- lookups ---------------------------------------------------------------

export function allCategories() {
  return CATEGORY_GROUPS.flatMap((g) => g.categories.map((c) => ({ ...c, group: g.name, groupId: g.id })));
}

export function categoryName(id) {
  const found = allCategories().find((c) => c.id === id);
  return found ? found.name : id;
}

export function accountName(state, id) {
  const found = state.accounts.find((a) => a.id === id);
  return found ? found.name : id;
}

export function monthIncome(state, month) {
  return state.income.filter((i) => i.date.startsWith(month)).reduce((s, i) => s + i.amount, 0);
}

export function monthTransactions(state, month) {
  return state.transactions.filter((t) => t.date.startsWith(month));
}

export function spentByCategory(state, month) {
  const spent = {};
  for (const t of monthTransactions(state, month)) spent[t.category] = (spent[t.category] || 0) + t.amount;
  return spent;
}

export function totalBudgeted(state) {
  return Object.values(state.budgets).reduce((s, v) => s + v, 0);
}

export function monthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function shiftMonth(month, delta) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function shortMonthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
}
