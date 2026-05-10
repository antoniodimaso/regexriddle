import { useEffect, useState } from "react";
import { leaderboardApi } from "../api/leaderboardApi";
import { toUserMessage } from "../api/client";
import { LoadState } from "../components/common/LoadState";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { LeaderboardTable } from "../components/leaderboard/LeaderboardTable";
import { PageStack } from "../components/layout/PageStack";
import { useAuth } from "../hooks/useAuth";
import type { LeaderboardEntry } from "../types/leaderboard";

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
        if (isMounted) {
          setEntries(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(toUserMessage(err));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <PageStack>
      <LoadState isLoading={isLoading} error={error} loadingLabel="Loading leaderboard" />

      {!isLoading && !error ? (
        <TerminalPanel title="Ranking table">
          <LeaderboardTable entries={entries} currentUsername={user?.username} />
        </TerminalPanel>
      ) : null}
    </PageStack>
  );
}
