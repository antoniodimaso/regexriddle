import type { Dispatch, FormEvent, ReactNode, SetStateAction } from "react";
import { useCallback } from "react";
import { useSessionDraft } from "../../hooks/useSessionDraft";
import { useUnsavedChangesWarning } from "../../hooks/useUnsavedChangesWarning";
import { DraftStatus } from "./DraftStatus";

type DraftableFormRenderProps<T extends object> = {
  form: T;
  setForm: Dispatch<SetStateAction<T>>;
  updateField: <K extends keyof T>(field: K, value: T[K]) => void;
  clearDraft: () => void;
  commitDraft: () => void;
  hasUnsavedChanges: boolean;
  hasStoredDraft: boolean;
  draftTime: string | null;
};

type DraftableFormSubmitHelpers = {
  commitDraft: () => void;
  clearDraft: () => void;
};

type DraftableFormProps<T extends object> = {
  draftKey: string;
  initialValue: T;
  children: (props: DraftableFormRenderProps<T>) => ReactNode;
  onSubmit: (form: T, helpers: DraftableFormSubmitHelpers) => Promise<void> | void;
  className?: string;
  isSubmitting?: boolean;
  isEmpty?: (value: T) => boolean;
};

function defaultIsEmpty<T extends object>(value: T) {
  return Object.values(value).every((field) => {
    if (typeof field === "string") {
      return field.trim() === "";
    }

    if (Array.isArray(field)) {
      return field.length === 0;
    }

    return field === null || field === undefined;
  });
}

export function DraftableForm<T extends object>({
  draftKey,
  initialValue,
  children,
  onSubmit,
  className,
  isSubmitting = false,
  isEmpty = defaultIsEmpty
}: DraftableFormProps<T>) {
  const {
    value: form,
    setValue: setForm,
    saveDraft,
    clearDraft,
    clearStoredDraft,
    hasUnsavedChanges,
    hasStoredDraft,
    draftTime
  } = useSessionDraft<T>({
    storageKey: draftKey,
    initialValue,
    isEmpty
  });

  const { allowNavigation } = useUnsavedChangesWarning({
    enabled: hasUnsavedChanges && !isSubmitting,
    onLeaveConfirmed: saveDraft
  });

  const updateField = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setForm((currentForm) => ({
        ...currentForm,
        [field]: value
      }));
    },
    [setForm]
  );

  const commitDraft = useCallback(() => {
    allowNavigation();
    clearStoredDraft();
  }, [allowNavigation, clearStoredDraft]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit(form, {
      commitDraft,
      clearDraft
    });
  }

  return (
    <form className={className} onSubmit={handleSubmit}>
      <DraftStatus
        hasDraft={hasStoredDraft}
        draftTime={draftTime}
        onClearDraft={clearDraft}
        disabled={isSubmitting}
      />

      {children({
        form,
        setForm,
        updateField,
        clearDraft,
        commitDraft,
        hasUnsavedChanges,
        hasStoredDraft,
        draftTime
      })}
    </form>
  );
}