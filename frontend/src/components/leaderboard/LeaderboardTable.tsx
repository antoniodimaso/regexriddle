import type { LeaderboardEntry } from "../../types/leaderboard";
import { compactNumber } from "../../utils/format";
import { DataTable } from "../common/DataTable";
import { EmptyState } from "../common/EmptyState";
import styles from "./LeaderboardTable.module.css";

export function LeaderboardTable({
  entries,
  currentUsername
}: {
  entries: LeaderboardEntry[];
  currentUsername?: string;
}) {
  if (entries.length === 0) {
    return <EmptyState>No solved riddles yet. The ranking table is waiting for its first entry.</EmptyState>;
  }

  return (
    <DataTable minWidth="38rem">
      <table>
        <caption>REGEXRIDDLE leaderboard</caption>
        <thead>
          <tr>
            <th>#</th>
            <th>Username</th>
            <th>Solved</th>
            <th>Avg attempts</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => {
            const username = entry.username ?? entry.user?.username ?? "unknown";
            const isCurrent = currentUsername && username === currentUsername;

            return (
              <tr key={`${username}-${entry.userId ?? index}`} className={isCurrent ? styles.current : ""}>
                <td>{isCurrent ? "→" : entry.rank ?? index + 1}</td>
                <td>{username}</td>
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
