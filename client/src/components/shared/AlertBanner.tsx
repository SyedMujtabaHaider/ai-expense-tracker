import type { Alert, AlertType } from "../../types";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/Badge";

type AlertBannerProps = {
  alert: Alert;
};

function stripInternalPrefix(message: string): string {
  const trimmed = message.trim();
  const prefixPattern = /^\[[A-Z_]+\]\[\d{4}-\d{2}\]\[[^\]]+\]\s*/;
  return trimmed.replace(prefixPattern, "");
}

function titleFor(type: AlertType): string {
  switch (type) {
    case "NEAR_LIMIT":
      return "Near budget limit";
    case "EXCEEDED":
      return "Budget exceeded";
    case "UNUSUAL":
      return "Unusual spending detected";
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

function mapVariant(type: AlertType): "warning" | "danger" | "default" {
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

export function AlertBanner({ alert }: AlertBannerProps) {
  const variant = mapVariant(alert.type);
  const title = titleFor(alert.type);
  const body = stripInternalPrefix(alert.message);
  return (
    <div className={cn("flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3")}>
      <div className="space-y-1">
        <Badge text={alert.type} variant={variant} />
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="text-sm text-slate-700">{body}</p>
      </div>
      {alert.isRead ? (
        <Badge text="Read" variant="default" />
      ) : (
        <Badge text="Unread" variant="warning" />
      )}
    </div>
  );
}

