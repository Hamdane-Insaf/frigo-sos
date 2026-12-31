import { useEffect, useState } from "react";
import { liveQuery } from "dexie";

type Result<T> =
  | { status: "loading" | "error" }
  | { status: "ready"; data: T };

export function useNotebookQuery<T>(query: () => Promise<T>) {
  const [result, setResult] = useState<Result<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const subscription = liveQuery(query).subscribe({
      next: data => setResult({ status: "ready", data }),
      error: () => setResult({ status: "error" }),
    });
    return () => subscription.unsubscribe();
  }, [query, attempt]);

  function retry() {
    setResult({ status: "loading" });
    setAttempt(n => n + 1);
  }
  return { result, retry };
}
