import { Navigate, Outlet } from "react-router-dom";
import { getDashboardPath } from "../../data/auth.js";
import { useAuth } from "../../hooks/useAuth.js";
import AuthLoadingScreen from "./AuthLoadingScreen.jsx";

export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, profile, role, loading } = useAuth();

  if (loading || (isAuthenticated && !profile)) {
    return <AuthLoadingScreen message="Verificando sesión..." />;
  }

  if (isAuthenticated) {
    return <Navigate replace to={getDashboardPath(role)} />;
  }

  return children ?? <Outlet />;
}
