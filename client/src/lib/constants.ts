
export const ROUTES = {
  login: "/login",
  register: "/register",
  dashboard: "/",
  expenses: "/expenses",
  budgets: "/budgets",
  alerts: "/alerts",
  ai: "/ai",
} as const;

export const STORAGE_KEYS = {
  accessToken: "expense_tracker_access_token",
} as const;

export const CURRENCY = {
  locale: "en-PK",
  currency: "PKR",
} as const;

