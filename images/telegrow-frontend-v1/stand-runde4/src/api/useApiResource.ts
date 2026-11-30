import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/api/client";
import type { AsyncStatus } from "@/api/types";

export interface ResourceState<T> {
  status: AsyncStatus;
  data: T | null;
  error: ApiError | null;
  retry: () => void;
}

/**
 * Runs an API-layer loader. Pass a stable list of primitive dependencies.
 * Components never fetch themselves.
 */
export function useApiResource<T>(
  loader: () => Promise<T>,
  dependencies: readonly (string | number | boolean | null | undefined)[] = [],
): ResourceState<T> {
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [attempt, setAttempt] = useState(0);
  const dependencyKey = JSON.stringify(dependencies);

  useEffect(() => {
    let current = true;
    setStatus("loading");
    setError(null);

    loader()
      .then((result) => {
        if (!current) return;
        setData(result);
        setStatus("success");
      })
      .catch((caught: unknown) => {
        if (!current) return;
        if (caught instanceof DOMException && caught.name === "AbortError")
          return;
        const apiError =
          caught instanceof ApiError
            ? caught
            : new ApiError(
                0,
                caught instanceof Error
                  ? caught.message
                  : "Unbekannter Fehler.",
              );
        setData(null);
        setError(apiError);
        setStatus("error");
      });

    return () => {
      current = false;
    };
    // The caller controls reloads with the dependency key and retry attempts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dependencyKey, attempt]);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return { status, data, error, retry };
}
