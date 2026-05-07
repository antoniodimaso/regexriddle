import { Navigate, Outlet } from "react-router-dom";
import { Spinner } from "../components/common/Spinner";
import { useAuth } from "../hooks/useAuth";

export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <Spinner label="Checking session" />;
  if (isAuthenticated) return <Navigate to="/challenges" replace />;

  return <Outlet />;
}
