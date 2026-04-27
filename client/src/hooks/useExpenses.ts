import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";

import type { Expense } from "../types";
import type { ExpenseListQuery, ExpenseListResponse } from "../features/expenses/expenseService";
import { expenseService } from "../features/expenses/expenseService";

type UseExpensesResult = {
  data: ExpenseListResponse | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  
  setQuery: Dispatch<SetStateAction<ExpenseListQuery>>;
  query: ExpenseListQuery;
};

export function useExpenses(initialQuery?: ExpenseListQuery): UseExpensesResult {
  const [query, setQuery] = useState<ExpenseListQuery>(initialQuery ?? { page: 1, pageSize: 10 });
  const [data, setData] = useState<ExpenseListResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async (q: ExpenseListQuery) => {
    const resp = await expenseService.list(q);
    const safeItems: Expense[] = Array.isArray(resp.items) ? resp.items : [];
    setData({ ...resp, items: safeItems });
  }, []);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await fetchExpenses(query);
    } catch {
      setError("Failed to load expenses.");
    } finally {
      setIsLoading(false);
    }
  }, [fetchExpenses, query]);

  useEffect(() => {
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        await fetchExpenses(query);
      } catch {
        setError("Failed to load expenses.");
      } finally {
        setIsLoading(false);
      }
    };
    void run();
  }, [fetchExpenses, query]);

  return { data, isLoading, error, refetch, setQuery, query };
}

