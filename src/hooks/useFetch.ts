import { useState, useEffect, useCallback } from "react";


type State<T> =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: T; fetchedAt: number };

export function useFetch<T>(fetcher: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetcher(controller.signal)
      .then((data) => setState({ status: "success", data, fetchedAt: Date.now() }))
      .catch((e) => {
        if (e.name !== "AbortError") setState({ status: "error", error: e.message });
      });
    return () => controller.abort();
  }, [fetcher, tick]);

  const refetch = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, refetch };
}