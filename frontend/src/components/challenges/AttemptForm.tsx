import { useState } from "react";
import { challengeApi } from "../../api/challengeApi";
import { toUserMessage } from "../../api/client";
import { MAX_REGEX_FLAGS_LENGTH } from "../../config/limits";
import type { Attempt, ChallengePlayState } from "../../types/challenge";
import { ActionRow } from "../common/ActionRow";
import { Alert } from "../common/Alert";
import { Button } from "../common/Button";
import { DraftableForm } from "../common/DraftableForm";
import { FormField } from "../common/FormField";
import styles from "./AttemptForm.module.css";

type Props = {
  challengeId: string;
  onAttemptCreated: (attempt: Attempt, playState: ChallengePlayState) => void;
};

type AttemptFormState = {
  proposedPattern: string;
  flags: string;
};

type SubmitHelpers = {
  commitDraft: () => void;
  clearDraft: () => void;
};

const initialAttemptForm: AttemptFormState = {
  proposedPattern: "",
  flags: ""
};

export function AttemptForm({ challengeId, onAttemptCreated }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(form: AttemptFormState, helpers: SubmitHelpers) {
    setError(null);

    if (!form.proposedPattern.trim()) {
      setError("Insert a regex before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await challengeApi.submitAttempt(challengeId, {
        proposedPattern: form.proposedPattern.trim(),
        flags: form.flags.trim()
      });

      helpers.commitDraft();
      helpers.clearDraft();
      onAttemptCreated(response.attempt, response.playState);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DraftableForm<AttemptFormState>
      draftKey={`regexriddle:attempt-draft:${challengeId}:v1`}
      initialValue={initialAttemptForm}
      className={styles.form}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    >
      {({ form, updateField }) => (
        <>
          {error ? <Alert tone="danger">{error}</Alert> : null}

          <FormField
            label="Your regex"
            name="proposedPattern"
            data-testid="attempt-pattern"
            multiline
            value={form.proposedPattern}
            onChange={(event) => updateField("proposedPattern", event.currentTarget.value)}
            placeholder="^[a-z]+$"
            hint="Use ^ and $ when your answer should match the whole string."
            rows={5}
          />

          <FormField
            label="Flags"
            name="flags"
            data-testid="attempt-flags"
            value={form.flags}
            onChange={(event) => updateField("flags", event.currentTarget.value)}
            placeholder="i"
            maxLength={MAX_REGEX_FLAGS_LENGTH}
            hint="Optional. Supported flags: i, m, u."
          />

          <ActionRow align="end">
            <Button type="submit" data-testid="attempt-submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting" : "Submit attempt"}
            </Button>
          </ActionRow>
        </>
      )}
    </DraftableForm>
  );
}
