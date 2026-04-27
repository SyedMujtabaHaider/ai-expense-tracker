import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";
import { formatDate } from "../../lib/utils";
import type { Alert, AlertType } from "../../types";
import { alertService } from "./alertService";
import { useAlerts } from "../../hooks/useAlerts";


function stripInternalPrefix(message: string): string {
  const trimmed = message.trim();
  const prefixPattern = /^\[[A-Z_]+\]\[\d{4}-\d{2}\]\[[^\]]+\]\s*/;
  return trimmed.replace(prefixPattern, "");
}


function formatAlert(alert: Alert): { title: string; body: string } {
  const body = stripInternalPrefix(alert.message);
  switch (alert.type) {
    case "NEAR_LIMIT":
      return { title: "Near budget limit", body };
    case "EXCEEDED":
      return { title: "Budget exceeded", body };
    case "UNUSUAL":
      return { title: "Unusual spending detected", body };
    default: {
      const _exhaustive: never = alert.type;
      return { title: _exhaustive, body };
    }
  }
}

function badgeVariant(type: AlertType): "warning" | "danger" | "default" {
  switch (type) {
    case "NEAR_LIMIT":
      return "warning";
    case "EXCEEDED":
      return "danger";
    case "UNUSUAL":
      return "default";
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

export default function AlertsPage() {
  const { data, isLoading, error, refetch } = useAlerts();
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

  const filtered = useMemo(() => {
    const items = data ?? [];
    if (filter === "unread") {
      return items.filter((a) => !a.isRead);
    }
    if (filter === "read") {
      return items.filter((a) => a.isRead);
    }
    return items;
  }, [data, filter]);

  const markRead = async (alert: Alert) => {
    try {
      await alertService.markRead(alert.id);
      toast.success("Marked as read.");
      await refetch();
    } catch {
      toast.error("Failed to update alert.");
    }
  };

  const remove = async (alert: Alert) => {
    const ok = window.confirm("Delete this alert?");
    if (!ok) {
      return;
    }
    try {
      await alertService.remove(alert.id);
      toast.success("Alert deleted.");
      await refetch();
    } catch {
      toast.error("Failed to delete alert.");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">Alerts</h1>
        <p className="text-sm text-slate-600">Review and manage your spending alerts.</p>
      </div>

      <Card
        title="Alerts"
        headerRight={
          <div className="w-44">
            <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="all">All</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </Select>
          </div>
        }
      >
        {isLoading ? (
          <div className="py-8">
            <Spinner label="Loading alerts..." />
          </div>
        ) : error ? (
          <p className="text-sm text-rose-700">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-slate-600">No alerts.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((a) => {
              const formatted = formatAlert(a);
              return (
              <div key={a.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge text={a.type} variant={badgeVariant(a.type)} />
                    {a.isRead ? <Badge text="Read" variant="default" /> : <Badge text="Unread" variant="warning" />}
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{formatted.title}</p>
                  <p className="text-sm text-slate-700">{formatted.body}</p>
                  <p className="text-xs text-slate-500">{formatDate(a.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  {!a.isRead ? (
                    <Button variant="secondary" size="sm" onClick={() => markRead(a)}>
                      Mark read
                    </Button>
                  ) : null}
                  <Button variant="danger" size="sm" onClick={() => remove(a)}>
                    Delete
                  </Button>
                </div>
              </div>
            );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

