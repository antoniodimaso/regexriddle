import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { challengeApi } from "../../api/challengeApi";
import { toUserMessage } from "../../api/client";
import { MAX_CONTROL_STRINGS_PER_GROUP, MAX_REGEX_FLAGS_LENGTH } from "../../config/limits";
import { hasTooManyItems, splitMultiline } from "../../utils/forms";
import { ActionRow } from "../common/ActionRow";
import { Alert } from "../common/Alert";
import { Button } from "../common/Button";
import { DraftableForm } from "../common/DraftableForm";
import { FieldGrid } from "../common/FieldGrid";
import { FormField } from "../common/FormField";
import styles from "./ChallengeForm.module.css";

type FormState = {
  title: string;
  description: string;
  secretPattern: string;
  flags: string;
  positiveExample: string;
  negativeExample: string;
  positiveControls: string;
  negativeControls: string;
};

type SubmitHelpers = {
  commitDraft: () => void;
};

const initialState: FormState = {
  title: "",
  description: "",
  secretPattern: "",
  flags: "",
  positiveExample: "",
  negativeExample: "",
  positiveControls: "",
  negativeControls: ""
};

function hasDuplicates(values: string[]): boolean {
  return new Set(values).size !== values.length;
}

function hasOverlap(leftValues: string[], rightValues: string[]): boolean {
  const leftSet = new Set(leftValues);
  return rightValues.some((value) => leftSet.has(value));
}

export function ChallengeForm() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(form: FormState, helpers: SubmitHelpers) {
    setError(null);

    const positiveControls = splitMultiline(form.positiveControls);
    const negativeControls = splitMultiline(form.negativeControls);

    if (
      !form.title.trim() ||
      !form.secretPattern.trim() ||
      !form.positiveExample.trim() ||
      !form.negativeExample.trim()
    ) {
      setError("Make sure to fill in all required fields: title, secret regex, matching example and non-matching example.");
      return;
    }

    if (positiveControls.length === 0 || negativeControls.length === 0) {
      setError("Add at least one hidden matching string and one hidden non-matching string.");
      return;
    }

    if (
      hasTooManyItems(positiveControls, MAX_CONTROL_STRINGS_PER_GROUP) ||
      hasTooManyItems(negativeControls, MAX_CONTROL_STRINGS_PER_GROUP)
    ) {
      setError(`Use at most ${MAX_CONTROL_STRINGS_PER_GROUP} hidden matching strings and ${MAX_CONTROL_STRINGS_PER_GROUP} hidden non-matching strings.`);
      return;
    }

    if (hasDuplicates(positiveControls) || hasDuplicates(negativeControls) || hasOverlap(positiveControls, negativeControls)) {
      setError("Hidden matching strings must be unique and cannot appear in both matching and non-matching examples.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await challengeApi.createChallenge({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        secretPattern: form.secretPattern.trim(),
        flags: form.flags.trim(),
        positiveExample: form.positiveExample,
        negativeExample: form.negativeExample,
        positiveControls,
        negativeControls
      });

      helpers.commitDraft();
      navigate(`/challenges/${response.challenge.id}`);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DraftableForm<FormState>
      draftKey="regexriddle:create-challenge-draft:v1"
      initialValue={initialState}
      className={styles.form}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    >
      {({ form, updateField }) => (
        <>
          {error ? <Alert tone="danger">{error}</Alert> : null}

          <FieldGrid>
            <FormField
              label="Title"
              name="title"
              data-testid="challenge-title"
              value={form.title}
              onChange={(event) => updateField("title", event.currentTarget.value)}
              placeholder="Riddle title"
            />

            <FormField
              label="Flags"
              name="flags"
              data-testid="challenge-flags"
              value={form.flags}
              onChange={(event) => updateField("flags", event.currentTarget.value)}
              placeholder="i"
              maxLength={MAX_REGEX_FLAGS_LENGTH}
              hint="Optional. Supported flags: i, m, u."
            />
          </FieldGrid>

          <FormField
            label="Description"
            name="description"
              data-testid="challenge-description"
            multiline
            value={form.description}
            onChange={(event) => updateField("description", event.currentTarget.value)}
            placeholder="Describe the riddle...."
            rows={4}
          />

          <FormField
            label="Secret regex"
            name="secretPattern"
              data-testid="challenge-secret-pattern"
            value={form.secretPattern}
            onChange={(event) => updateField("secretPattern", event.currentTarget.value)}
            placeholder="^[0-9]+$"
            hint="Hidden pattern that the players need to guess."
          />

          <FieldGrid>
            <FormField
              label="Matching example"
              name="matchingExample"
              data-testid="challenge-positive-example"
              value={form.positiveExample}
              onChange={(event) => updateField("positiveExample", event.currentTarget.value)}
              placeholder="..."
              hint="Visible to players. Ensure that these examples are accepted by the secret regex."
            />

            <FormField
              label="Non-matching example"
              name="nonMatchingExample"
              data-testid="challenge-negative-example"
              value={form.negativeExample}
              onChange={(event) => updateField("negativeExample", event.currentTarget.value)}
              placeholder="..."
              hint="Visible to players. Ensure that these examples are rejected by the secret regex."
            />
          </FieldGrid>

          <FieldGrid>
            <FormField
              label="Hidden matching control strings"
              name="positiveControls"
              data-testid="challenge-positive-controls"
              multiline
              value={form.positiveControls}
              onChange={(event) => updateField("positiveControls", event.currentTarget.value)}
              placeholder={"123\n007\n9999"}
              hint="One per line. Maximum 10. A valid solution must accept these."
              rows={8}
            />

            <FormField
              label="Hidden non-matching control strings"
              name="negativeControls"
              data-testid="challenge-negative-controls"
              multiline
              value={form.negativeControls}
              onChange={(event) => updateField("negativeControls", event.currentTarget.value)}
              placeholder={"abc\n12a\nhello"}
              hint="One per line. Maximum 10. A valid solution must reject these."
              rows={8}
            />
          </FieldGrid>

          <ActionRow align="end">
            <Button type="submit" data-testid="create-riddle-submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating" : "Create riddle"}
            </Button>
          </ActionRow>
        </>
      )}
    </DraftableForm>
  );
}
