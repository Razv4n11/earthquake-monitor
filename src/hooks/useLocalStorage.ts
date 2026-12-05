import { useCallback, useState } from "react";

interface LocalStorageState<T> {
  value: T;
  error: string | null;
}

type Validator<T> = (value: unknown) => value is T;

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validator: Validator<T>,
) {
  const [state, setState] = useState<LocalStorageState<T>>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored === null) return { value: initialValue, error: null };

      const parsed: unknown = JSON.parse(stored);
      if (!validator(parsed)) {
        return {
          value: initialValue,
          error: "Could not read saved data from browser storage: stored data has an invalid format.",
        };
      }

      return { value: parsed, error: null };
    } catch (error) {
      return {
        value: initialValue,
        error: `Could not read saved data from browser storage: ${getErrorMessage(error)}`,
      };
    }
  });

  const setValue = useCallback((value: T) => {
    let error: string | null = null;
    try {
      const serialized = JSON.stringify(value);
      if (serialized === undefined) throw new Error("The value cannot be serialized.");
      window.localStorage.setItem(key, serialized);
    } catch (cause) {
      error = `Could not save data to browser storage: ${getErrorMessage(cause)}`;
    }

    setState({ value, error });
  }, [key]);

  return { value: state.value, setValue, error: state.error };
}
