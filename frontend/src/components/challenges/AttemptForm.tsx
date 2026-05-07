import type React from "react";
import { useState } from "react";
import { challengeApi } from "../../api/challengeApi";
import { toUserMessage } from "../../api/client";
import type { Attempt } from "../../types/challenge";
import { Alert } from "../common/Alert";
import { Button } from "../common/Button";
import { FormField } from "../common/FormField";
import styles from "./AttemptForm.module.css";

type Props = {
  challengeId: string;
  onAttemptCreated: (attempt: Attempt) => void;
};

export function AttemptForm({ challengeId, onAttemptCreated }: Props) {
  const [proposedPattern, setProposedPattern] = useState("");
  const [flags, setFlags] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!proposedPattern.trim()) {
      setError("Insert a regex before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await challengeApi.submitAttempt(challengeId, {
        proposedPattern: proposedPattern.trim(),
        flags: flags.trim()
      });
      onAttemptCreated(response.attempt);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <FormField
        label="Attempt regex"
        name="proposedPattern"
        multiline
        value={proposedPattern}
        onChange={(event) => setProposedPattern(event.currentTarget.value)}
        placeholder="^[a-z]+$"
        hint="Use anchors ^ and $ if the entire string must match."
        rows={5}
      />
      <FormField
        label="Flags"
        name="flags"
        value={flags}
        onChange={(event) => setFlags(event.currentTarget.value)}
        placeholder="i"
        maxLength={8}
        hint="Optional. Use only flags allowed by the backend."
      />
      <div className={styles.actions}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting" : "Submit attempt"}
        </Button>
      </div>
    </form>
  );
}
