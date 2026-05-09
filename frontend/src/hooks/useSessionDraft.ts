import { useCallback, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

type StoredDraft<T> = {
  version: number;
  savedAt: string;
  value: T;
};

type UseSessionDraftOptions<T> = {
  storageKey: string;
  initialValue: T;
  isEmpty: (value: T) => boolean;
  version?: number;
};

function readDraft<T>(storageKey: string, version: number, initialValue: T) {
  if (typeof window === "undefined") {
    return {
      value: initialValue,
      savedAt: null as string | null
    };
  }

  try {
    const rawDraft = window.sessionStorage.getItem(storageKey);

    if (!rawDraft) {
      return {
        value: initialValue,
        savedAt: null as string | null
      };
    }

    const parsedDraft = JSON.parse(rawDraft) as StoredDraft<T>;

    if (parsedDraft.version !== version) {
      window.sessionStorage.removeItem(storageKey);

      return {
        value: initialValue,
        savedAt: null as string | null
      };
    }

    return {
      value: parsedDraft.value,
      savedAt: parsedDraft.savedAt
    };
  } catch {
    window.sessionStorage.removeItem(storageKey);

    return {
      value: initialValue,
      savedAt: null as string | null
    };
  }
}

function formatDraftTime(value: string | null) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function useSessionDraft<T>({
  storageKey,
  initialValue,
  isEmpty,
  version = 1
}: UseSessionDraftOptions<T>) {
  const [initialDraft] = useState(() => readDraft(storageKey, version, initialValue));

  const [value, setValue] = useState<T>(initialDraft.value);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(initialDraft.savedAt);

  const hasUnsavedChanges = !isEmpty(value);
  const hasStoredDraft = Boolean(lastSavedAt) && !isEmpty(value);
  const draftTime = useMemo(() => formatDraftTime(lastSavedAt), [lastSavedAt]);

  const saveDraft = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (isEmpty(value)) {
      window.sessionStorage.removeItem(storageKey);
      setLastSavedAt(null);
      return;
    }

    const savedAt = new Date().toISOString();

    const draft: StoredDraft<T> = {
      version,
      savedAt,
      value
    };

    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(draft));
      setLastSavedAt(savedAt);
    } catch {
      // if sessionStorage is full fail silently (dont want to break the app as this is a non critical feature)
    }
  }, [storageKey, version, value, isEmpty]);

  const clearStoredDraft = useCallback(() => {
    window.sessionStorage.removeItem(storageKey);
    setLastSavedAt(null);
  }, [storageKey]);

  const clearDraft = useCallback(() => {
    setValue(initialValue);
    clearStoredDraft();
  }, [clearStoredDraft, initialValue]);

  return {
    value,
    setValue: setValue as Dispatch<SetStateAction<T>>,
    saveDraft,
    clearDraft,
    clearStoredDraft,
    hasUnsavedChanges,
    hasStoredDraft,
    draftTime
  };
}