import { useEffect, useState } from "react";
import { challengeApi } from "../api/challengeApi";
import { toUserMessage } from "../api/client";
import { ChallengeCard } from "../components/challenges/ChallengeCard";
import { Button, LinkButton } from "../components/common/Button";
import { EmptyState } from "../components/common/EmptyState";
import { LoadState } from "../components/common/LoadState";
import { PageIntro } from "../components/common/PageIntro";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";
import type { Challenge, ChallengePagination } from "../types/challenge";
import styles from "./ChallengesPage.module.css";

const PAGE_SIZE = 12;
const initialPagination: ChallengePagination = {
  page: 1,
  size: PAGE_SIZE,
  total: 0,
  totalPages: 1
};

export function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<ChallengePagination>(initialPagination);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const debounceId = window.setTimeout(() => {
      async function loadChallenges() {
        setIsLoading(true);
        setError(null);

        try {
          const result = await challengeApi.listChallenges({
            q: query,
            page,
            size: PAGE_SIZE
          });

          if (isMounted) {
            setChallenges(result.challenges);
            setPagination(result.pagination);
          }
        } catch (err) {
          if (isMounted) {
            setError(toUserMessage(err));
            setChallenges([]);
            setPagination(initialPagination);
          }
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      }

      void loadChallenges();
    }, 250);

    return () => {
      isMounted = false;
      window.clearTimeout(debounceId);
    };
  }, [query, page]);

  function handleQueryChange(event: React.ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
    setPage(1);
  }

  const firstVisibleItem = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.size + 1;
  const lastVisibleItem = Math.min(pagination.page * pagination.size, pagination.total);

  return (
    <PageStack>
      <TerminalPanel title="Riddle list">
        <div className={styles.headerRow}>
          <PageIntro description="Choose a riddle and get guessing!" />
          <LinkButton to="/create">Create riddle</LinkButton>
        </div>
      </TerminalPanel>

      <div className={styles.toolbar}>
        <label>
          <span>Filter</span>
          <input
            data-testid="challenge-filter"
            value={query}
            onChange={handleQueryChange}
            placeholder="search"
          />
        </label>
        <span data-testid="challenge-result-count">
          {pagination.total === 0
            ? "0 riddle(s)"
            : `${firstVisibleItem}-${lastVisibleItem} of ${pagination.total} riddle(s)`}
        </span>
      </div>

      <LoadState isLoading={isLoading} error={error} loadingLabel="Loading riddles" />

      {!isLoading && !error && challenges.length === 0 ? (
        <TerminalPanel title="No riddles">
          <EmptyState>No riddles found. Be the first to create one!</EmptyState>
        </TerminalPanel>
      ) : null}

      <div className={styles.grid} data-testid="challenge-grid">
        {challenges.map((challenge) => (
          <ChallengeCard key={challenge.id} challenge={challenge} />
        ))}
      </div>

      {!isLoading && !error && pagination.totalPages > 1 ? (
        <div className={styles.pagination} data-testid="challenge-pagination">
          <Button
            type="button"
            variant="ghost"
            data-testid="challenge-page-prev"
            disabled={pagination.page <= 1}
            onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
          >
            Previous
          </Button>
          <span>
            Page {pagination.page} / {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="ghost"
            data-testid="challenge-page-next"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => setPage((currentPage) => Math.min(pagination.totalPages, currentPage + 1))}
          >
            Next
          </Button>
        </div>
      ) : null}
    </PageStack>
  );
}
