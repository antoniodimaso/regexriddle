import type React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toUserMessage } from "../api/client";
import { Alert } from "../components/common/Alert";
import { Button } from "../components/common/Button";
import { FormField } from "../components/common/FormField";
import { TerminalPanel } from "../components/common/TerminalPanel";
import { useAuth } from "../hooks/useAuth";
import styles from "./AuthPages.module.css";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login({ emailOrUsername, password });
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/challenges";
      navigate(from, { replace: true });
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.authPage}>
      <TerminalPanel title="Login">
        <form className={styles.form} onSubmit={handleSubmit}>
          {error ? <Alert tone="danger">{error}</Alert> : null}
          <FormField
            label="Email or username"
            name="emailOrUsername"
            value={emailOrUsername}
            onChange={(event) => setEmailOrUsername(event.currentTarget.value)}
            autoComplete="username"
            required
          />
          <FormField
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            autoComplete="current-password"
            required
          />
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Logging in" : "Login"}</Button>
          <p className={styles.switch}>No account yet? <Link to="/register">Create one</Link>.</p>
        </form>
      </TerminalPanel>
    </div>
  );
}
