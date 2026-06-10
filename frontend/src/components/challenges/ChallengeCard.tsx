import { Link } from "react-router-dom";
import type { Challenge } from "../../types/challenge";
import { Badge } from "../common/Badge";
import { UserIdentity } from "../users/UserIdentity";
import { ChallengeExamples } from "./ChallengeExamples";
import styles from "./ChallengeCard.module.css";

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  return (
    <article className={styles.card} data-testid="challenge-card">
      <header className={styles.header}>
        <div>
          <span className={styles.id}>#{challenge.id.slice(0, 6)}</span>
          <h3 data-testid="challenge-card-title">{challenge.title}</h3>
        </div>

        <Badge tone={challenge.solvedByMe ? "success" : "neutral"}>
          {challenge.solvedByMe ? "solved" : "riddle"}
        </Badge>
      </header>

      <p className={styles.description}>
        {challenge.description || "Read the examples and solve the riddle."}
      </p>

      <ChallengeExamples
        positiveValue={challenge.positiveExample}
        negativeValue={challenge.negativeExample}
      />

      <footer className={styles.footer}>
        <span className={styles.authorLine}>
          by <UserIdentity user={challenge.author} />
        </span>
        <Link to={`/challenges/${challenge.id}`}>[ Open ]</Link>
      </footer>
    </article>
  );
}
