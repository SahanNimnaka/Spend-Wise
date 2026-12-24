import { useCallback, useEffect, useRef, useState } from "react";

import { getApiErrorMessage, isAbortError } from "../api/client";
import { listBudgets } from "../services/budgets";
import type { Budget, Period } from "../types/api";

export function useBudgets(period: Period) {
  const [items, setItems] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const reload = useCallback(async (): Promise<void> => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const result = await listBudgets(
        { month: period.month, year: period.year },
        controller.signal,
      );

      if (requestId !== requestIdRef.current) {
        return;
      }

      setItems(result.items);
      setIsLoading(false);
    } catch (requestError) {
      if (isAbortError(requestError) || requestId !== requestIdRef.current) {
        return;
      }

      setError(getApiErrorMessage(requestError));
      setIsLoading(false);
    }
  }, [period.month, period.year]);

  useEffect(() => {
    // Data fetching on mount is the intended external synchronization here.
    // oxlint-disable-next-line react/set-state-in-effect
    void reload();

    return () => {
      controllerRef.current?.abort();
    };
  }, [reload]);

  return { items, isLoading, error, reload };
}
