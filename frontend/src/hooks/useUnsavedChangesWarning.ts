import { useCallback, useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";

const LEAVE_PAGE_MESSAGE =
  "You are leaving this page without completing the submit operation. The values you entered will be saved and restored when you return. Are you sure you want to leave?";

type UseUnsavedChangesWarningOptions = {
  enabled: boolean;
  onLeaveConfirmed?: () => void;
};

export function useUnsavedChangesWarning({
  enabled,
  onLeaveConfirmed
}: UseUnsavedChangesWarningOptions) {
  const enabledRef = useRef(enabled);
  const onLeaveConfirmedRef = useRef(onLeaveConfirmed);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    onLeaveConfirmedRef.current = onLeaveConfirmed;
  }, [onLeaveConfirmed]);

  const blocker = useBlocker(() => enabledRef.current);

  const allowNavigation = useCallback(() => {
    enabledRef.current = false;
  }, []);

  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (!enabledRef.current) {
        return;
      }

      onLeaveConfirmedRef.current?.();

      event.preventDefault();

      /*
        Modern browsers ignore custom beforeunload messages
        and show their own generic warning.
      */
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (blocker.state !== "blocked") {
      return;
    }

    const shouldLeave = window.confirm(LEAVE_PAGE_MESSAGE);

    if (shouldLeave) {
      onLeaveConfirmedRef.current?.();
      enabledRef.current = false;
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker]);

  return {
    allowNavigation
  };
}