import styles from "./Spinner.module.css";

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className={styles.spinner} role="status" aria-live="polite">
      <span className={styles.cursor}>_</span> {label}...
    </div>
  );
}
