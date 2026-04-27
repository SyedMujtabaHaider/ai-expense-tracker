import { cn } from "../../lib/utils";

type BudgetProgressBarProps = {
  used: number;
  limit: number;
};

function getColor(pct: number): string {
  if (pct < 80) {
    return "bg-emerald-600";
  }
  if (pct < 100) {
    return "bg-amber-600";
  }
  return "bg-rose-600";
}

export function BudgetProgressBar({ used, limit }: BudgetProgressBarProps) {
  const pct = limit > 0 ? Math.min(999, (used / limit) * 100) : 0;
  const bar = getColor(pct);
  return (
    <div className="w-full">
      <div className="h-2 w-full rounded-full bg-slate-100">
        <div className={cn("h-2 rounded-full", bar)} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <p className="mt-1 text-xs text-slate-600">{pct.toFixed(0)}%</p>
    </div>
  );
}

