import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import styles from "./FormField.module.css";

type BaseProps = {
  label: string;
  hint?: string;
  error?: string | null;
  children?: ReactNode;
};

type InputProps = BaseProps & InputHTMLAttributes<HTMLInputElement> & { multiline?: false };
type TextareaProps = BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { multiline: true };

export function FormField(props: InputProps | TextareaProps) {
  const { label, hint, error, children, multiline, ...inputProps } = props;
  const id = inputProps.id ?? inputProps.name ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <label className={styles.field} htmlFor={id}>
      <span className={styles.label}>{label}</span>
      {multiline ? (
        <textarea id={id} className={styles.control} {...(inputProps as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input id={id} className={styles.control} {...(inputProps as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {children}
      {hint ? <span className={styles.hint}>{hint}</span> : null}
      {error ? <span className={styles.error}>{error}</span> : null}
    </label>
  );
}
