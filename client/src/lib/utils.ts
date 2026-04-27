import { CURRENCY } from "./constants";

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(isoDate: string): string {
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat(CURRENCY.locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(dt);
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

