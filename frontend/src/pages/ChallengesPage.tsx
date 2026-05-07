import { useEffect, useMemo, useState } from "react";
import { challengeApi } from "../api/challengeApi";
import { toUserMessage } from "../api/client";
import { Alert } from "../components/common/Alert";
import { LinkButton } from "../components/common/Button";
import { Spinner } from "../components/common/Spinner";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { ChallengeCard } from "../components/challenges/ChallengeCard";
import { useAuth } from "../hooks/useAuth";
import type { Challenge } from "../types/challenge";
import styles from "./ChallengesPage.module.css";

export function ChallengesPage() {
  const { isAuthenticated } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadChallenges() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await challengeApi.listChallenges();
        if (isMounted) setChallenges(result);
      } catch (err) {
        if (isMounted) setError(toUserMessage(err));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    void loadChallenges();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredChallenges = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return challenges;
    return challenges.filter((challenge) =>
      [challenge.title, challenge.description, challenge.positiveExample, challenge.negativeExample]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalized))
    );
  }, [challenges, query]);

  return (
    <div className={styles.page}>
      <TerminalPanel title="Challenge index">
        <div className={styles.headerRow}>
          <div>
            <h1>Public riddles</h1>
            <p>Read the visible examples, infer the hidden rule, submit a regex, and climb the leaderboard.</p>
          </div>
          {isAuthenticated ? <LinkButton to="/create">Create challenge</LinkButton> : <LinkButton to="/login" variant="ghost">Login to play</LinkButton>}
        </div>
      </TerminalPanel>

      <div className={styles.toolbar}>
        <label>
          <span>Filter</span>
          <input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="search title or examples" />
        </label>
        <span>{filteredChallenges.length} challenge(s)</span>
      </div>

      {isLoading ? <Spinner label="Loading challenges" /> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}

      {!isLoading && !error && filteredChallenges.length === 0 ? (
        <TerminalPanel title="Empty index">
          <p className={styles.empty}>No challenge found. Create the first riddle and seed the board.</p>
        </TerminalPanel>
      ) : null}

      <div className={styles.grid}>
        {filteredChallenges.map((challenge) => <ChallengeCard key={challenge.id} challenge={challenge} />)}
      </div>
    </div>
  );
}
