import { useEffect, useMemo, useState } from "react";
import { challengeApi } from "../api/challengeApi";
import { toUserMessage } from "../api/client";
import { ChallengeCard } from "../components/challenges/ChallengeCard";
import { LinkButton } from "../components/common/Button";
import { EmptyState } from "../components/common/EmptyState";
import { LoadState } from "../components/common/LoadState";
import { PageIntro } from "../components/common/PageIntro";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";
import type { Challenge } from "../types/challenge";
import styles from "./ChallengesPage.module.css";

export function ChallengesPage() {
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
        if (isMounted) {
          setChallenges(result);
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

    void loadChallenges();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredChallenges = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return challenges;
    }

    return challenges.filter((challenge) =>
      [challenge.title, challenge.description, challenge.positiveExample, challenge.negativeExample]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalized))
    );
  }, [challenges, query]);

  return (
    <PageStack>
      <TerminalPanel title="Challenge index">
        <div className={styles.headerRow}>
          <PageIntro description="Choose a challenge, study its clues, and infer the hidden rule to climb the ranking." />
          <LinkButton to="/create">Create challenge</LinkButton>
        </div>
      </TerminalPanel>

      <div className={styles.toolbar}>
        <label>
          <span>Filter</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="search title or examples"
          />
        </label>
        <span>{filteredChallenges.length} challenge(s)</span>
      </div>

      <LoadState isLoading={isLoading} error={error} loadingLabel="Loading challenges" />

      {!isLoading && !error && filteredChallenges.length === 0 ? (
        <TerminalPanel title="Empty index">
          <EmptyState>No riddles found. Create the first one and start the board.</EmptyState>
        </TerminalPanel>
      ) : null}

      <div className={styles.grid}>
        {filteredChallenges.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
        ))}
      </div>
    </PageStack>
  );
}
