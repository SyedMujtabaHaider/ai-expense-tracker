import { cn } from "../../lib/utils";

type SpinnerProps = {
  label?: string;
  className?: string;
};

export function Spinner({ label = "Loading", className }: SpinnerProps) {
  return (
    <div className={cn("flex items-center gap-2 text-slate-600", className)}>
      <span
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700"
        aria-hidden="true"
      />
      <span className="text-sm">{label}</span>
    </div>
  );
}

