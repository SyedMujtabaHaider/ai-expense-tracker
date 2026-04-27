import type { ReactNode } from "react";

import { cn } from "../../lib/utils";

type CardProps = {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerRight?: ReactNode;
};

export function Card({
  title,
  description,
  children,
  headerRight,
  className,
}: CardProps) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-4", className)}>
      {(title ?? description ?? headerRight) ? (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title ? <h3 className="text-sm font-semibold text-slate-900">{title}</h3> : null}
            {description ? (
              <p className="mt-0.5 text-xs text-slate-600">{description}</p>
            ) : null}
          </div>
          {headerRight ?? null}
        </div>
      ) : null}
      <div>{children}</div>
    </div>
  );
}

