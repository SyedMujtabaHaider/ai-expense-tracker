import { useCallback, useEffect, useState } from "react";

import type { Alert } from "../types";
import { alertService } from "../features/alerts/alertService";

type UseAlertsResult = {
  data: Alert[] | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};


export function useAlerts(): UseAlertsResult {
  const [data, setData] = useState<Alert[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    const alerts = await alertService.list();
    setData(alerts);
  }, []);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await fetchAlerts();
    } catch {
      setError("Failed to load alerts.");
    } finally {
      setIsLoading(false);
    }
  }, [fetchAlerts]);

  useEffect(() => {
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        await fetchAlerts();
      } catch {
        setError("Failed to load alerts.");
      } finally {
        setIsLoading(false);
      }
    };
    void run();
  }, [fetchAlerts]);

  return { data, isLoading, error, refetch };
}

