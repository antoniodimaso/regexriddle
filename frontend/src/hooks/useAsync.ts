import { useCallback, useState } from "react";
import { toUserMessage } from "../api/client";

export function useAsyncAction<TArgs extends unknown[], TResult>(action: (...args: TArgs) => Promise<TResult>) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return await action(...args);
      } catch (err) {
        setError(toUserMessage(err));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [action]
  );

  return { run, isLoading, error, setError };
}
