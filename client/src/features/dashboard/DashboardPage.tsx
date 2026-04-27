import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Card } from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import { AlertBanner } from "../../components/shared/AlertBanner";
import { StatCard } from "../../components/shared/StatCard";
import { formatCurrency, formatDate } from "../../lib/utils";
import { alertService } from "../alerts/alertService";
import { dashboardService, type DashboardSummary } from "./dashboardService";
import { SpendingChart } from "./SpendingChart";


export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [alerts, setAlerts] = useState<Array<{ id: string; type: "NEAR_LIMIT" | "EXCEEDED" | "UNUSUAL"; message: string; isRead: boolean; createdAt: string }> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const unreadAlerts = useMemo(() => (alerts ?? []).filter((a) => !a.isRead), [alerts]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const [s, a] = await Promise.all([dashboardService.getSummary(), alertService.list()]);
        setSummary(s);
        setAlerts(a);
      } catch {
        toast.error("Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, []);

  if (loading || !summary) {
    return (
      <div className="flex items-center justify-center py-10">
        <Spinner label="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <StatCard label="Total this month" value={formatCurrency(summary.totalThisMonth)} />
        <StatCard
          label="Budget remaining"
          value={summary.budgetOverallRemaining !== null ? formatCurrency(summary.budgetOverallRemaining) : "—"}
          hint={summary.budgetOverallLimit !== null ? `Limit: ${formatCurrency(summary.budgetOverallLimit)}` : "No overall budget set"}
        />
        <StatCard label="Active alerts" value={String(summary.unreadAlertsCount)} />
        <StatCard
          label="Top category"
          value={summary.topCategory ? summary.topCategory.name : "—"}
          hint={summary.topCategory ? formatCurrency(summary.topCategory.total) : "No spending yet"}
        />
      </div>

      {unreadAlerts.length > 0 ? (
        <div className="space-y-2">
          {unreadAlerts.slice(0, 3).map((a) => (
            <AlertBanner key={a.id} alert={a} />
          ))}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title="Spending by category" description="This month">
          {summary.spendingByCategory.length > 0 ? (
            <SpendingChart data={summary.spendingByCategory.map((d) => ({ name: d.name, total: d.total }))} />
          ) : (
            <p className="text-sm text-slate-600">No spending yet for this month.</p>
          )}
        </Card>

        <Card title="Recent expenses" description="Last 5 entries">
          {summary.recentExpenses.length > 0 ? (
            <div className="space-y-2">
              {summary.recentExpenses.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{e.category.name}</p>
                    <p className="text-xs text-slate-600">{formatDate(e.date)}</p>
                    {e.note ? <p className="mt-1 text-xs text-slate-700">{e.note}</p> : null}
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{formatCurrency(e.amount)}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">No expenses yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

