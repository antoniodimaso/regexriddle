import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { challengeApi } from "../../api/challengeApi";
import { toUserMessage } from "../../api/client";
import { splitMultiline } from "../../utils/forms";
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

    const positiveControls = splitMultiline(form.positiveControls, 10);
    const negativeControls = splitMultiline(form.negativeControls, 10);

    if (
      !form.title.trim() ||
      !form.secretPattern.trim() ||
      !form.positiveExample.trim() ||
      !form.negativeExample.trim()
    ) {
      setError("Title, secret regex, positive example and negative example are required.");
      return;
    }

    if (positiveControls.length === 0 || negativeControls.length === 0) {
      setError("Add at least one accepted and one rejected secret example.");
      return;
    }

    if (hasDuplicates(positiveControls) || hasDuplicates(negativeControls) || hasOverlap(positiveControls, negativeControls)) {
      setError("Secret control strings must be unique and cannot appear in both accepted and rejected examples.");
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
              value={form.title}
              onChange={(event) => updateField("title", event.currentTarget.value)}
              placeholder="Only numbers"
            />

            <FormField
              label="Flags"
              name="flags"
              value={form.flags}
              onChange={(event) => updateField("flags", event.currentTarget.value)}
              placeholder="i"
              maxLength={8}
              hint="Optional. Use supported regex flags such as i when needed."
            />
          </FieldGrid>

          <FormField
            label="Description"
            name="description"
            multiline
            value={form.description}
            onChange={(event) => updateField("description", event.currentTarget.value)}
            placeholder="Give players a short clue without revealing the solution."
            rows={4}
          />

          <FormField
            label="Secret regex"
            name="secretPattern"
            value={form.secretPattern}
            onChange={(event) => updateField("secretPattern", event.currentTarget.value)}
            placeholder="^[0-9]+$"
            hint="This is the answer pattern. Players will not see it."
          />

          <FieldGrid>
            <FormField
              label="Positive example"
              name="positiveExample"
              value={form.positiveExample}
              onChange={(event) => updateField("positiveExample", event.currentTarget.value)}
              placeholder="12345"
              hint="Visible clue. This string should match the secret regex."
            />

            <FormField
              label="Negative example"
              name="negativeExample"
              value={form.negativeExample}
              onChange={(event) => updateField("negativeExample", event.currentTarget.value)}
              placeholder="hello"
              hint="Visible clue. This string should not match the secret regex."
            />
          </FieldGrid>

          <FieldGrid>
            <FormField
              label="Secret accepted examples"
              name="positiveControls"
              multiline
              value={form.positiveControls}
              onChange={(event) => updateField("positiveControls", event.currentTarget.value)}
              placeholder={"123\n007\n9999"}
              hint="One per line. Maximum 10. A correct answer must accept these."
              rows={8}
            />

            <FormField
              label="Secret rejected examples"
              name="negativeControls"
              multiline
              value={form.negativeControls}
              onChange={(event) => updateField("negativeControls", event.currentTarget.value)}
              placeholder={"abc\n12a\nhello"}
              hint="One per line. Maximum 10. A correct answer must reject these."
              rows={8}
            />
          </FieldGrid>

          <ActionRow align="end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating" : "Create challenge"}
            </Button>
          </ActionRow>
        </>
      )}
    </DraftableForm>
  );
}
