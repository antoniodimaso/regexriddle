import type { Attempt } from "../../types/challenge";
import { formatDate } from "../../utils/format";
import { DataTable } from "../common/DataTable";
import { EmptyState } from "../common/EmptyState";
import styles from "./AttemptHistory.module.css";

export function AttemptHistory({ attempts }: { attempts: Attempt[] }) {
  if (attempts.length === 0) {
    return <EmptyState>No attempts yet. Make the first move.</EmptyState>;
  }

  return (
    <DataTable minWidth="45rem">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Timestamp</th>
            <th>Regex</th>
            <th>Matching</th>
            <th>Non-matching</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt, index) => (
            <tr key={attempt.id ?? `${attempt.proposedPattern}-${index}`}>
              <td>{attempts.length - index}</td>
              <td>{formatDate(attempt.createdAt)}</td>
              <td>
                <code>{attempt.proposedPattern}</code>
              </td>
              <td>
                {attempt.positiveMatchedCount}/{attempt.totalPositive}
              </td>
              <td>
                {attempt.negativeCorrectCount}/{attempt.totalNegative}
              </td>
              <td className={attempt.isSolved ? styles.solved : styles.notSolved}>
                {attempt.isSolved ? "SOLVED" : "NOT SOLVED"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </DataTable>
  );
}
