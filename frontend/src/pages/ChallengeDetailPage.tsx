import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { challengeApi } from "../api/challengeApi";
import { toUserMessage } from "../api/client";
import { AttemptForm } from "../components/challenges/AttemptForm";
import { AttemptHistory } from "../components/challenges/AttemptHistory";
import { AttemptResult } from "../components/challenges/AttemptResult";
import { ChallengeExamples } from "../components/challenges/ChallengeExamples";
import { Alert } from "../components/common/Alert";
import { BackLink } from "../components/common/BackLink";
import { Badge } from "../components/common/Badge";
import { Button } from "../components/common/Button";
import { DescriptionList } from "../components/common/DescriptionList";
import { Spinner } from "../components/common/Spinner";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { UserIdentity } from "../components/users/UserIdentity";
import { PageStack } from "../components/layout/PageStack";
import type { Attempt, Challenge, ChallengePlayState } from "../types/challenge";
import { formatDate } from "../utils/format";
import styles from "./ChallengeDetailPage.module.css";

function getBlockedMessage(playState?: ChallengePlayState) {
  switch (playState?.blockReason) {
    case "CREATOR":
      return "You cannot solve your own riddle.";
    case "SOLVED":
      return "You already solved this riddle.";
    case "ATTEMPTS_EXHAUSTED":
      return "Game over! You have run out of attempts.";
    default:
      return null;
  }
}

export function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [latestAttempt, setLatestAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadChallengeDetails() {
      if (!id) {
        setError("Riddle not found.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const currentChallenge = await challengeApi.getChallenge(id);
        const currentAttempts = currentChallenge.myAttempts ?? [];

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

  function handleAttemptCreated(attempt: Attempt, playState: ChallengePlayState) {
    setLatestAttempt(attempt);
    setAttempts((currentAttempts) => [attempt, ...currentAttempts]);
    setChallenge((currentChallenge) =>
      currentChallenge
        ? {
            ...currentChallenge,
            solvedByMe: playState.solvedByMe,
            playState
          }
        : currentChallenge
    );
  }

  async function handleDeleteChallenge() {
    if (!id || !challenge) return;

    const confirmed = window.confirm("Delete this riddle and all related attempts? This cannot be undone.");
    if (!confirmed) return;

    setDeleteError(null);
    setIsDeleting(true);

    try {
      await challengeApi.deleteChallenge(id);
      navigate("/challenges", { replace: true });
    } catch (err) {
      setDeleteError(toUserMessage(err));
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <Spinner label="Loading riddle" />;
  }

  if (error) {
    return <Alert tone="danger">{error}</Alert>;
  }

  if (!challenge || !id) {
    return <Alert tone="danger">Riddle not found.</Alert>;
  }

  const playState = challenge.playState;
  const blockedMessage = getBlockedMessage(playState);

  return (
    <PageStack>
      <BackLink to="/challenges">Back to challenges</BackLink>

      <div className={styles.layout}>
        <TerminalPanel title="Riddle details">
          <article className={styles.challengeInfo}>
            <div className={styles.titleRow}>
              <div>
                <h1>{challenge.title}</h1>
                <p className={styles.authorLine}>
                  Author: <UserIdentity user={challenge.author} />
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
                { label: "Secret regex", value: "hidden" }
              ]}
            />

            {playState?.isCreator ? (
              <div className={styles.deleteBox}>
                {deleteError ? <Alert tone="danger">{deleteError}</Alert> : null}
                <p>As the author, you can delete this riddle. Existing attempts and hidden checks will be removed.</p>
                <Button type="button" variant="danger" data-testid="delete-riddle-submit" onClick={handleDeleteChallenge} disabled={isDeleting}>
                  {isDeleting ? "Deleting" : "Delete riddle"}
                </Button>
              </div>
            ) : null}
          </article>
        </TerminalPanel>

        <div className={styles.sideColumn}>
          <TerminalPanel title="Submit solution">
            {playState && !playState.isCreator ? (
              <p className={styles.attemptCounter} data-testid="attempts-remaining">
                Attempts remaining: {playState.attemptsRemaining} / {playState.attemptsLimit}
              </p>
            ) : null}

            {blockedMessage ? (
              <Alert tone={playState?.blockReason === "SOLVED" ? "success" : "danger"}>{blockedMessage}</Alert>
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
