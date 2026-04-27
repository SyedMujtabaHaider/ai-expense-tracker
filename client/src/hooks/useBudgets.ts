import { useCallback, useEffect, useState } from "react";

import type { Budget } from "../types";
import { budgetService } from "../features/budgets/budgetService";

type UseBudgetsResult = {
  data: Budget[] | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

export function useBudgets(): UseBudgetsResult {
  const [data, setData] = useState<Budget[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBudgets = useCallback(async () => {
    const budgets = await budgetService.list();
    setData(budgets);
  }, []);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await fetchBudgets();
    } catch {
      setError("Failed to load budgets.");
    } finally {
      setIsLoading(false);
    }
  }, [fetchBudgets]);

  useEffect(() => {
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        await fetchBudgets();
      } catch {
        setError("Failed to load budgets.");
      } finally {
        setIsLoading(false);
      }
    };
    void run();
  }, [fetchBudgets]);

  return { data, isLoading, error, refetch };
}

