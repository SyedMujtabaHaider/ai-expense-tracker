import { Button } from "../../components/ui/Button";
import { formatCurrency, formatDate } from "../../lib/utils";
import type { Expense } from "../../types";

type ExpenseTableProps = {
  items: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
};


export function ExpenseTable({ items, onEdit, onDelete }: ExpenseTableProps) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-600">No expenses match these filters.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Note</th>
            <th className="px-4 py-3 text-right">Amount</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((e) => (
            <tr key={e.id} className="border-t border-slate-200">
              <td className="px-4 py-3 text-slate-700">{formatDate(e.date)}</td>
              <td className="px-4 py-3 text-slate-900">
                {e.category?.icon ? `${e.category.icon} ` : ""}
                {e.category?.name ?? "—"}
              </td>
              <td className="px-4 py-3 text-slate-700">{e.note ?? "—"}</td>
              <td className="px-4 py-3 text-right font-semibold text-slate-900">
                {formatCurrency(e.amount)}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => onEdit(e)}>
                    Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => onDelete(e)}>
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

