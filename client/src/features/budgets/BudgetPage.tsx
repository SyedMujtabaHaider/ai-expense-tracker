/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { BudgetProgressBar } from "../../components/shared/BudgetProgressBar";
import { Card } from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import { formatCurrency } from "../../lib/utils";
import type { Category } from "../../types";
import { expenseService } from "../expenses/expenseService";
import { dashboardService, type DashboardSummary } from "../dashboard/dashboardService";
import { CategoryBudgetLimitEditor, SetCategoryBudgetForm } from "./SetCategoryBudgetForm";
import { SetBudgetForm } from "./SetBudgetForm";
import { budgetService } from "./budgetService";


export default function BudgetPage() {
  const now = useMemo(() => new Date(), []);
  const month = now.getUTCMonth() + 1;
  const year = now.getUTCFullYear();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [budgets, setBudgets] = useState<Array<{ id: string; limit: number; month: number; year: number; categoryId?: string | null }> | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const overallBudget = useMemo(() => {
    const b = (budgets ?? []).find((x) => x.year === year && x.month === month && (!x.categoryId || x.categoryId === null));
    return b?.limit ?? null;
  }, [budgets, year, month]);

  const categoryBudgets = useMemo(() => {
    return (budgets ?? []).filter((b) => b.year === year && b.month === month && b.categoryId);
  }, [budgets, year, month]);

  const reload = async () => {
    setLoading(true);
    try {
      const [s, b, c] = await Promise.all([
        dashboardService.getSummary({ month, year }),
        budgetService.list(),
        expenseService.categories(),
      ]);
      setSummary(s);
      setBudgets(b);
      setCategories(c);
    } catch {
      toast.error("Failed to load budgets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || !summary || !budgets || !categories) {
    return (
      <div className="flex items-center justify-center py-10">
        <Spinner label="Loading budgets..." />
      </div>
    );
  }

  const usedOverall = summary.totalThisMonth;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">Budgets</h1>
        <p className="text-sm text-slate-600">Set monthly budgets and track usage.</p>
      </div>

      <Card title="Overall budget" description={`Month ${month}, ${year}`}>
        <SetBudgetForm month={month} year={year} existingLimit={overallBudget} onSaved={reload} />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs text-slate-600">Used</p>
            <p className="text-lg font-semibold text-slate-900">{formatCurrency(usedOverall)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs text-slate-600">Limit</p>
            <p className="text-lg font-semibold text-slate-900">
              {overallBudget !== null ? formatCurrency(overallBudget) : "—"}
            </p>
          </div>
        </div>
        {overallBudget !== null ? (
          <div className="mt-3">
            <BudgetProgressBar used={usedOverall} limit={overallBudget} />
          </div>
        ) : null}
      </Card>

      <Card title="Category budgets" description="Progress this month">
        <div className="mb-4 rounded-lg border border-slate-100 bg-slate-50 p-3">
          <p className="mb-2 text-sm font-medium text-slate-800">Add or replace a category budget</p>
          <SetCategoryBudgetForm month={month} year={year} categories={categories} onSaved={reload} />
        </div>
        {categoryBudgets.length === 0 ? (
          <p className="text-sm text-slate-600">No category budgets set for this month yet.</p>
        ) : (
          <div className="space-y-3">
            {categoryBudgets.map((b) => {
              const catId = b.categoryId ?? null;
              const cat = catId ? categories.find((c) => c.id === catId) : null;
              const used =
                catId !== null
                  ? summary.spendingByCategory.find((s) => s.categoryId === catId)?.total ?? 0
                  : 0;

              return (
                <div key={b.id} className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {cat?.icon ? `${cat.icon} ` : ""}
                        {cat?.name ?? "Unknown category"}
                      </p>
                      <p className="text-xs text-slate-600">
                        Used {formatCurrency(used)} / Limit {formatCurrency(b.limit)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <BudgetProgressBar used={used} limit={b.limit} />
                  </div>
                  <CategoryBudgetLimitEditor budgetId={b.id} limit={b.limit} onSaved={reload} />
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

