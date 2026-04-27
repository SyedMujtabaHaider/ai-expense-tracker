import { Card } from "../ui/Card";

type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
};

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card className="p-4" title={label} description={hint}>
      <div className="text-2xl font-semibold text-slate-900">{value}</div>
    </Card>
  );
}

