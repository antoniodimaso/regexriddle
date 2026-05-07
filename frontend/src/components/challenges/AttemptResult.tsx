import type { Attempt } from "../../types/challenge";
import { percent } from "../../utils/format";
import { Badge } from "../common/Badge";
import styles from "./AttemptResult.module.css";

export function AttemptResult({ attempt }: { attempt: Attempt }) {
  return (
    <div className={styles.result}>
      <div>
        <span>POSITIVE</span>
        <strong>{attempt.positiveMatchedCount} / {attempt.totalPositive}</strong>
        <small>{percent(attempt.positiveMatchedCount, attempt.totalPositive)}</small>
      </div>
      <div>
        <span>NEGATIVE</span>
        <strong>{attempt.negativeCorrectCount} / {attempt.totalNegative}</strong>
        <small>{percent(attempt.negativeCorrectCount, attempt.totalNegative)}</small>
      </div>
      <div>
        <span>STATUS</span>
        <strong className={attempt.isSolved ? styles.solved : styles.notSolved}>
          {attempt.isSolved ? "SOLVED" : "NOT SOLVED"}
        </strong>
        <Badge tone={attempt.isSolved ? "success" : "danger"}>{attempt.isSolved ? "clear" : "retry"}</Badge>
      </div>
    </div>
  );
}
