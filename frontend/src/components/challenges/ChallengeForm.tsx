import type React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { challengeApi } from "../../api/challengeApi";
import { toUserMessage } from "../../api/client";
import { splitMultiline } from "../../utils/forms";
import { Alert } from "../common/Alert";
import { Button } from "../common/Button";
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

export function ChallengeForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof FormState) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((current) => ({ ...current, [field]: event.currentTarget.value }));
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const positiveControls = splitMultiline(form.positiveControls, 10);
    const negativeControls = splitMultiline(form.negativeControls, 10);

    if (!form.title.trim() || !form.secretPattern.trim() || !form.positiveExample.trim() || !form.negativeExample.trim()) {
      setError("Title, secret regex, positive example and negative example are required.");
      return;
    }

    if (positiveControls.length === 0 || negativeControls.length === 0) {
      setError("Add at least one positive and one negative hidden control string.");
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
      navigate(`/challenges/${response.challenge.id}`);
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <div className={styles.gridTwo}>
        <FormField label="Title" name="title" value={form.title} onChange={updateField("title")} placeholder="Only numbers" />
        <FormField label="Flags" name="flags" value={form.flags} onChange={updateField("flags")} placeholder="i" maxLength={8} />
      </div>
      <FormField
        label="Description"
        name="description"
        multiline
        value={form.description}
        onChange={updateField("description")}
        placeholder="Explain the visible rule without revealing the solution."
        rows={4}
      />
      <FormField
        label="Secret regex"
        name="secretPattern"
        value={form.secretPattern}
        onChange={updateField("secretPattern")}
        placeholder="^[0-9]+$"
        hint="This is stored server-side and never shown to solvers."
      />
      <div className={styles.gridTwo}>
        <FormField
          label="Positive example"
          name="positiveExample"
          value={form.positiveExample}
          onChange={updateField("positiveExample")}
          placeholder="12345"
          hint="Visible to every player. Must match the secret regex."
        />
        <FormField
          label="Negative example"
          name="negativeExample"
          value={form.negativeExample}
          onChange={updateField("negativeExample")}
          placeholder="hello"
          hint="Visible to every player. Must not match the secret regex."
        />
      </div>
      <div className={styles.gridTwo}>
        <FormField
          label="Hidden positive controls"
          name="positiveControls"
          multiline
          value={form.positiveControls}
          onChange={updateField("positiveControls")}
          placeholder={"123\n007\n9999"}
          hint="One per line. Maximum 10. These must match."
          rows={8}
        />
        <FormField
          label="Hidden negative controls"
          name="negativeControls"
          multiline
          value={form.negativeControls}
          onChange={updateField("negativeControls")}
          placeholder={"abc\n12a\nhello"}
          hint="One per line. Maximum 10. These must not match."
          rows={8}
        />
      </div>
      <div className={styles.actions}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating" : "Create challenge"}
        </Button>
      </div>
    </form>
  );
}
