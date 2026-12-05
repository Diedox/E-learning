import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AUTH_DASHBOARD_PATHS, getDashboardPath } from "../../data/auth.js";
import { useAuth } from "../../hooks/useAuth.js";
import AuthLoadingScreen from "./AuthLoadingScreen.jsx";

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, profile, role, loading } = useAuth();
  const location = useLocation();

  if (loading || (isAuthenticated && !profile)) {
    return <AuthLoadingScreen message="Verificando sesión..." />;
  }

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  if (allowedRoles?.length > 0 && !allowedRoles.includes(role)) {
    if (role && role in AUTH_DASHBOARD_PATHS) {
      return <Navigate replace to={getDashboardPath(role)} />;
    }

    return <Navigate replace to="/login" />;
  }

  return <Outlet />;
}
