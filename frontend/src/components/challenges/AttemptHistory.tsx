import type { Attempt } from "../../types/challenge";
import { formatDate } from "../../utils/format";
import styles from "./AttemptHistory.module.css";

export function AttemptHistory({ attempts }: { attempts: Attempt[] }) {
  if (attempts.length === 0) {
    return <p className={styles.empty}>No attempts yet. Be the first process to run.</p>;
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>#</th>
            <th>Timestamp</th>
            <th>Regex</th>
            <th>Positive</th>
            <th>Negative</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt, index) => (
            <tr key={attempt.id ?? `${attempt.proposedPattern}-${index}`}>
              <td>{attempts.length - index}</td>
              <td>{formatDate(attempt.createdAt)}</td>
              <td><code>{attempt.proposedPattern}</code></td>
              <td>{attempt.positiveMatchedCount}/{attempt.totalPositive}</td>
              <td>{attempt.negativeCorrectCount}/{attempt.totalNegative}</td>
              <td className={attempt.isSolved ? styles.solved : styles.notSolved}>{attempt.isSolved ? "SOLVED" : "NOT SOLVED"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
