import { Link } from "react-router-dom";
import type { Challenge } from "../../types/challenge";
import { Badge } from "../common/Badge";
import { ChallengeExamples } from "./ChallengeExamples";
import styles from "./ChallengeCard.module.css";

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const author = challenge.author?.username ?? "unknown";

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div>
          <span className={styles.id}>#{challenge.id.slice(0, 6)}</span>
          <h3>{challenge.title}</h3>
        </div>

        <Badge tone={challenge.solvedByMe ? "success" : "neutral"}>
          {challenge.solvedByMe ? "solved" : "riddle"}
        </Badge>
      </header>

      <p className={styles.description}>
        {challenge.description || "Decode the hidden pattern from the examples."}
      </p>

      <ChallengeExamples
        positiveValue={challenge.positiveExample}
        negativeValue={challenge.negativeExample}
      />

      <footer className={styles.footer}>
        <span>by {author}</span>
        <Link to={`/challenges/${challenge.id}`}>[ Open ]</Link>
      </footer>
    </article>
  );
}
