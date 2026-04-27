import type { SelectHTMLAttributes } from "react";

import { cn } from "../../lib/utils";

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> & {
  label?: string;
  error?: string;
  className?: string;
};

export function Select({ label, error, className, id, children, ...rest }: SelectProps) {
  const selectId = id ?? rest.name;
  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={selectId} className="mb-1 block text-sm text-slate-700">
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        className={cn(
          "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-300",
          error ? "border-rose-400 focus:ring-rose-200" : "",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}

