import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import type { Category, Expense } from "../../types";
import { AddExpenseModal } from "./AddExpenseModal";
import { EditExpenseModal } from "./EditExpenseModal";
import { ExpenseFilters } from "./ExpenseFilters";
import { ExpenseTable } from "./ExpenseTable";
import { expenseService } from "./expenseService";
import { useExpenses } from "../../hooks/useExpenses";


export default function ExpensesPage() {
  const { data, isLoading, error, refetch, setQuery } = useExpenses({
    page: 1,
    pageSize: 10,
    sortBy: "date",
    sortOrder: "desc",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);

  const handleFiltersChange = useCallback(
    (next: {
      month?: number;
      year?: number;
      categoryId?: string;
      sortBy: "date" | "amount";
      sortOrder: "asc" | "desc";
    }) => {
      setQuery((prev) => ({
        ...prev,
        ...next,
        page: 1,
      }));
    },
    [setQuery],
  );

  useEffect(() => {
    const run = async () => {
      try {
        const cats = await expenseService.categories();
        setCategories(cats);
      } catch {
        toast.error("Failed to load categories.");
      }
    };
    void run();
  }, []);

  const onDelete = useCallback(
    async (e: Expense) => {
      const ok = window.confirm("Delete this expense?");
      if (!ok) {
        return;
      }
      try {
        await expenseService.remove(e.id);
        toast.success("Expense deleted.");
        await refetch();
      } catch {
        toast.error("Failed to delete expense.");
      }
    },
    [refetch],
  );

  const pagination = data
    ? {
        page: data.page,
        totalPages: data.totalPages,
      }
    : { page: 1, totalPages: 1 };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Expenses</h1>
          <p className="text-sm text-slate-600">Add, edit, and filter your expenses.</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)}>Add expense</Button>
      </div>

      <Card title="Filters">
        <ExpenseFilters
          categories={categories}
          defaultMonth={undefined}
          defaultYear={undefined}
          onChange={handleFiltersChange}
        />
      </Card>

      <Card
        title="Expenses"
        headerRight={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() =>
                setQuery((prev) => ({
                  ...prev,
                  page: Math.max(1, (prev.page ?? 1) - 1),
                }))
              }
            >
              Prev
            </Button>
            <span className="text-sm text-slate-700">
              Page {pagination.page} / {pagination.totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                setQuery((prev) => ({
                  ...prev,
                  page: Math.min(pagination.totalPages, (prev.page ?? 1) + 1),
                }))
              }
            >
              Next
            </Button>
          </div>
        }
      >
        {isLoading ? (
          <div className="py-10">
            <Spinner label="Loading expenses..." />
          </div>
        ) : error ? (
          <p className="text-sm text-rose-700">{error}</p>
        ) : (
          <ExpenseTable items={data?.items ?? []} onEdit={(e) => setEditExpense(e)} onDelete={onDelete} />
        )}
      </Card>

      <AddExpenseModal
        isOpen={isAddOpen}
        categories={categories}
        onClose={() => setIsAddOpen(false)}
        onCreated={refetch}
      />
      <EditExpenseModal
        isOpen={Boolean(editExpense)}
        expense={editExpense}
        categories={categories}
        onClose={() => setEditExpense(null)}
        onUpdated={refetch}
      />
    </div>
  );
}

