import { Alert } from "./Alert";
import { Spinner } from "./Spinner";

type LoadStateProps = {
  isLoading: boolean;
  error?: string | null;
  loadingLabel?: string;
};

export function LoadState({ isLoading, error, loadingLabel = "Loading" }: LoadStateProps) {
  if (isLoading) {
    return <Spinner label={loadingLabel} />;
  }

  if (error) {
    return <Alert tone="danger">{error}</Alert>;
  }

  return null;
}
