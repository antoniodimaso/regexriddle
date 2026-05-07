import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { challengeApi } from "../api/challengeApi";
import { toUserMessage } from "../api/client";
import { AttemptForm } from "../components/challenges/AttemptForm";
import { AttemptHistory } from "../components/challenges/AttemptHistory";
import { AttemptResult } from "../components/challenges/AttemptResult";
import { Alert } from "../components/common/Alert";
import { Badge } from "../components/common/Badge";
import { LinkButton } from "../components/common/Button";
import { Spinner } from "../components/common/Spinner";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { useAuth } from "../hooks/useAuth";
import type { Attempt, Challenge } from "../types/challenge";
import { formatDate } from "../utils/format";
import styles from "./ChallengeDetailPage.module.css";

export function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [latestAttempt, setLatestAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        const currentChallenge = await challengeApi.getChallenge(id);
        const currentAttempts = isAuthenticated ? await challengeApi.getMyAttempts(id) : [];
        if (isMounted) {
          setChallenge(currentChallenge);
          setAttempts(currentAttempts);
          setLatestAttempt(currentAttempts[0] ?? null);
        }
      } catch (err) {
        if (isMounted) setError(toUserMessage(err));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    void load();
    return () => {
      isMounted = false;
    };
  }, [id, isAuthenticated]);

  function handleAttemptCreated(attempt: Attempt) {
    setLatestAttempt(attempt);
    setAttempts((current) => [attempt, ...current]);
  }

  if (isLoading) return <Spinner label="Loading challenge" />;
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!challenge || !id) return <Alert tone="danger">Challenge not found.</Alert>;

  const author = challenge.author?.username ?? challenge.authorUsername ?? "unknown";

  return (
    <div className={styles.page}>
      <Link className={styles.backLink} to="/challenges">&lt; Back to challenges</Link>
      <div className={styles.layout}>
        <TerminalPanel title="Challenge details">
          <article className={styles.challengeInfo}>
            <div className={styles.titleRow}>
              <div>
                <h1>{challenge.title}</h1>
                <p>Author: <span>{author}</span></p>
              </div>
              <Badge tone="warning">{challenge.difficulty ?? "riddle"}</Badge>
            </div>

            {challenge.description ? <p className={styles.description}>{challenge.description}</p> : null}

            <div className={styles.exampleGrid}>
              <div>
                <strong className={styles.match}>POSITIVE EXAMPLE</strong>
                <code>{challenge.positiveExample}</code>
              </div>
              <div>
                <strong className={styles.reject}>NEGATIVE EXAMPLE</strong>
                <code>{challenge.negativeExample}</code>
              </div>
            </div>

            <dl className={styles.meta}>
              <div><dt>Created</dt><dd>{formatDate(challenge.createdAt)}</dd></div>
              <div><dt>Flags</dt><dd>{challenge.flags || "none"}</dd></div>
              <div><dt>Secret data</dt><dd>hidden server-side</dd></div>
            </dl>
          </article>
        </TerminalPanel>

        <div className={styles.sideColumn}>
          <TerminalPanel title="Attempt regex">
            {isAuthenticated ? (
              <AttemptForm challengeId={id} onAttemptCreated={handleAttemptCreated} />
            ) : (
              <div className={styles.loginHint}>
                <p>Login to submit a regex attempt and save your progress.</p>
                <LinkButton to="/login">Login</LinkButton>
              </div>
            )}
          </TerminalPanel>

          {latestAttempt ? (
            <TerminalPanel title="Attempt result">
              <AttemptResult attempt={latestAttempt} />
            </TerminalPanel>
          ) : null}
        </div>
      </div>

      {isAuthenticated ? (
        <TerminalPanel title="Attempt history">
          <AttemptHistory attempts={attempts} />
        </TerminalPanel>
      ) : null}
    </div>
  );
}
