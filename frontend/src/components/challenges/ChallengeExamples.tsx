import styles from "./ChallengeExamples.module.css";

type ChallengeExamplesProps = {
  positiveValue: string;
  negativeValue: string;
  positiveLabel?: string;
  negativeLabel?: string;
};

export function ChallengeExamples({
  positiveValue,
  negativeValue,
  positiveLabel = "MATCHES ✓",
  negativeLabel = "DOES NOT MATCH ✗"
}: ChallengeExamplesProps) {
  return (
    <div className={styles.examples}>
      <div>
        <span className={styles.match}>{positiveLabel}</span>
        <code>{positiveValue}</code>
      </div>

      <div>
        <span className={styles.noMatch}>{negativeLabel}</span>
        <code>{negativeValue}</code>
      </div>
    </div>
  );
}
