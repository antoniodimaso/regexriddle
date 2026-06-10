import type { LeaderboardEntry } from "../../types/leaderboard";
import { compactNumber } from "../../utils/format";
import { DataTable } from "../common/DataTable";
import { EmptyState } from "../common/EmptyState";
import { UserIdentity } from "../users/UserIdentity";
import styles from "./LeaderboardTable.module.css";

export function LeaderboardTable({
  entries,
  currentUserId
}: {
  entries: LeaderboardEntry[];
  currentUserId?: string;
}) {
  if (entries.length === 0) {
    return <EmptyState>No solved riddles yet.</EmptyState>;
  }

  return (
    <DataTable minWidth="40rem">
      <table data-testid="leaderboard-table">
        <caption>REGEXRIDDLE leaderboard</caption>
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Solved</th>
            <th>Avg attempts</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => {
            const isCurrent = currentUserId === entry.user.id;

            return (
              <tr key={entry.user.id} className={isCurrent ? styles.current : ""}>
                <td>{isCurrent ? "→" : index + 1}</td>
                <td>
                  <UserIdentity user={entry.user} />
                </td>
                <td>{compactNumber(entry.solvedCount)}</td>
                <td>{compactNumber(entry.averageAttempts)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </DataTable>
  );
}
