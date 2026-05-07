import type React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toUserMessage } from "../api/client";
import { Alert } from "../components/common/Alert";
import { Button } from "../components/common/Button";
import { FormField } from "../components/common/FormField";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { useAuth } from "../hooks/useAuth";
import styles from "./AuthPages.module.css";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register({ username, email, password });
      navigate("/challenges", { replace: true });
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.authPage}>
      <TerminalPanel title="Register">
        <form className={styles.form} onSubmit={handleSubmit}>
          {error ? <Alert tone="danger">{error}</Alert> : null}
          <FormField label="Username" name="username" value={username} onChange={(event) => setUsername(event.currentTarget.value)} autoComplete="username" required />
          <FormField label="Email" name="email" type="email" value={email} onChange={(event) => setEmail(event.currentTarget.value)} autoComplete="email" required />
          <FormField label="Password" name="password" type="password" value={password} onChange={(event) => setPassword(event.currentTarget.value)} autoComplete="new-password" required />
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating" : "Create account"}</Button>
          <p className={styles.switch}>Already registered? <Link to="/login">Login</Link>.</p>
        </form>
      </TerminalPanel>
    </div>
  );
}
