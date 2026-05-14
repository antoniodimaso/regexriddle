import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { challengeApi } from "../api/challengeApi";
import { toUserMessage } from "../api/client";
import { AttemptForm } from "../components/challenges/AttemptForm";
import { AttemptHistory } from "../components/challenges/AttemptHistory";
import { AttemptResult } from "../components/challenges/AttemptResult";
import { ChallengeExamples } from "../components/challenges/ChallengeExamples";
import { Alert } from "../components/common/Alert";
import { BackLink } from "../components/common/BackLink";
import { Badge } from "../components/common/Badge";
import { DescriptionList } from "../components/common/DescriptionList";
import { Spinner } from "../components/common/Spinner";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { PageStack } from "../components/layout/PageStack";
import type { Attempt, Challenge } from "../types/challenge";
import { formatDate } from "../utils/format";
import styles from "./ChallengeDetailPage.module.css";

export function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [latestAttempt, setLatestAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadChallengeDetails() {
      if (!id) {
        setError("Challenge not found.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const [currentChallenge, currentAttempts] = await Promise.all([
          challengeApi.getChallenge(id),
          challengeApi.getMyAttempts(id)
        ]);

        if (!isMounted) {
          return;
        }

        setChallenge(currentChallenge);
        setAttempts(currentAttempts);
        setLatestAttempt(currentAttempts[0] ?? null);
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

    void loadChallengeDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  function handleAttemptCreated(attempt: Attempt) {
    setLatestAttempt(attempt);
    setAttempts((currentAttempts) => [attempt, ...currentAttempts]);

    if (attempt.isSolved) {
      setChallenge((currentChallenge) => (currentChallenge ? { ...currentChallenge, solvedByMe: true } : currentChallenge));
    }
  }

  if (isLoading) {
    return <Spinner label="Loading challenge" />;
  }

  if (error) {
    return <Alert tone="danger">{error}</Alert>;
  }

  if (!challenge || !id) {
    return <Alert tone="danger">Challenge not found.</Alert>;
  }

  const author = challenge.author?.username ?? "unknown";

  return (
    <PageStack>
      <BackLink to="/challenges">Back to challenges</BackLink>

      <div className={styles.layout}>
        <TerminalPanel title="Challenge details">
          <article className={styles.challengeInfo}>
            <div className={styles.titleRow}>
              <div>
                <h1>{challenge.title}</h1>
                <p>
                  Author: <span>{author}</span>
                </p>
              </div>

              <Badge tone={challenge.solvedByMe ? "success" : "neutral"}>{challenge.solvedByMe ? "solved" : "riddle"}</Badge>
            </div>

            {challenge.description ? <p className={styles.description}>{challenge.description}</p> : null}

            <ChallengeExamples
              positiveLabel="POSITIVE EXAMPLE"
              positiveValue={challenge.positiveExample}
              negativeLabel="NEGATIVE EXAMPLE"
              negativeValue={challenge.negativeExample}
            />

            <DescriptionList
              items={[
                { label: "Created", value: formatDate(challenge.createdAt) },
                { label: "Hidden answer", value: "protected" }
              ]}
            />
          </article>
        </TerminalPanel>

        <div className={styles.sideColumn}>
          <TerminalPanel title="Solve this riddle">
            {challenge.solvedByMe ? (
              <Alert tone="success">You already solved this challenge. Further attempts are disabled.</Alert>
            ) : (
              <AttemptForm challengeId={id} onAttemptCreated={handleAttemptCreated} />
            )}
          </TerminalPanel>

          {latestAttempt ? (
            <TerminalPanel title="Attempt result">
              <AttemptResult attempt={latestAttempt} />
            </TerminalPanel>
          ) : null}
        </div>
      </div>

      <TerminalPanel title="Attempt history">
        <AttemptHistory attempts={attempts} />
      </TerminalPanel>
    </PageStack>
  );
}
