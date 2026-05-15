import { Button } from "./Button";
import styles from "./DraftStatus.module.css";

type DraftStatusProps = {
  hasDraft: boolean;
  draftTime: string | null;
  onClearDraft: () => void;
  disabled?: boolean;
};

export function DraftStatus({
  hasDraft,
  draftTime,
  onClearDraft,
  disabled = false
}: DraftStatusProps) {
  if (!hasDraft) {
    return null;
  }

  return (
    <div className={styles.draftStatus}>
      <span>
        Draft restored${draftTime ? ` from ${draftTime}` : ""}. You can keep editing or clear it.
      </span>

      <Button type="button" variant="ghost" onClick={onClearDraft} disabled={disabled}>
        Clear draft
      </Button>
    </div>
  );
}