import { useEffect, useState } from "react";
import { leaderboardApi } from "../api/leaderboardApi";
import { toUserMessage } from "../api/client";
import { Alert } from "../components/common/Alert";
import { Spinner } from "../components/common/Spinner";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { LeaderboardTable } from "../components/leaderboard/LeaderboardTable";
import { useAuth } from "../hooks/useAuth";
import type { LeaderboardEntry } from "../types/leaderboard";
import styles from "./LeaderboardPage.module.css";

export function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await leaderboardApi.getLeaderboard();
        if (isMounted) setEntries(result);
      } catch (err) {
        if (isMounted) setError(toUserMessage(err));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    void load();
    return () => { isMounted = false; };
  }, []);

  return (
    <div className={styles.page}>
      <TerminalPanel title="Leaderboard">
        <div className={styles.copy}>
          <h1>Ranked by solved riddles.</h1>
          <p>Tie-breaker: lower average attempts. Precision matters.</p>
        </div>
      </TerminalPanel>
      {isLoading ? <Spinner label="Loading leaderboard" /> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {!isLoading && !error ? <TerminalPanel title="Ranking table"><LeaderboardTable entries={entries} currentUsername={user?.username} /></TerminalPanel> : null}
    </div>
  );
}
