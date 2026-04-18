import AsyncStorage from "@react-native-async-storage/async-storage";

const EXPENSES_KEY = "@expensio_expenses_v2";
const BUDGET_KEY   = "@expensio_budget";
const CURRENCY_KEY = "@expensio_currency";

export const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).substring(2);

// ─── Expenses ────────────────────────────────────────────────────
export const getExpenses = async () => {
  try {
    const json = await AsyncStorage.getItem(EXPENSES_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
};

export const saveExpense = async (expense) => {
  try {
    const existing = await getExpenses();
    const updated  = [{ ...expense, id: generateId() }, ...existing];
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) { console.error(e); }
};

export const updateExpense = async (id, data) => {
  try {
    const existing = await getExpenses();
    const updated  = existing.map((e) => (e.id === id ? { ...e, ...data } : e));
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) { console.error(e); }
};

export const deleteExpense = async (id) => {
  try {
    const existing = await getExpenses();
    const updated  = existing.filter((e) => e.id !== id);
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) { console.error(e); }
};

// ─── Budget ──────────────────────────────────────────────────────
export const getBudget = async () => {
  try {
    const val = await AsyncStorage.getItem(BUDGET_KEY);
    return val ? parseFloat(val) : 0;
  } catch { return 0; }
};

export const saveBudget = async (amount) => {
  try { await AsyncStorage.setItem(BUDGET_KEY, amount.toString()); }
  catch (e) { console.error(e); }
};

// ─── Currency ────────────────────────────────────────────────────
export const getCurrency = async () => {
  try {
    const val = await AsyncStorage.getItem(CURRENCY_KEY);
    return val || "$";
  } catch { return "$"; }
};

export const saveCurrency = async (symbol) => {
  try { await AsyncStorage.setItem(CURRENCY_KEY, symbol); }
  catch (e) { console.error(e); }
};

// ─── Helpers ─────────────────────────────────────────────────────
export const CATEGORIES = [
  { id: "food",          label: "Food & Drink",  color: "#F27070", emoji: "🍔" },
  { id: "transport",     label: "Transport",     color: "#FBBF24", emoji: "🚗" },
  { id: "shopping",      label: "Shopping",      color: "#A78BFA", emoji: "🛍️" },
  { id: "health",        label: "Health",        color: "#52D9A0", emoji: "💊" },
  { id: "entertainment", label: "Entertainment", color: "#5B8CFF", emoji: "🎮" },
  { id: "bills",         label: "Bills",         color: "#FB923C", emoji: "🏠" },
  { id: "education",     label: "Education",     color: "#60A5FA", emoji: "📚" },
  { id: "other",         label: "Other",         color: "#94A3B8", emoji: "💼" },
];

export const getCategoryById = (id) =>
  CATEGORIES.find((c) => c.id === id) || CATEGORIES[7];

export const formatCurrency = (amount, symbol = "$") =>
  `${symbol}${parseFloat(amount).toFixed(2)}`;

export const getMonthlyExpenses = (expenses) => {
  const now = new Date();
  return expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
};

export const getTotalByCategory = (expenses) =>
  CATEGORIES.map((cat) => ({
    ...cat,
    total: expenses
      .filter((e) => e.category === cat.id)
      .reduce((sum, e) => sum + parseFloat(e.amount), 0),
  })).filter((c) => c.total > 0);
