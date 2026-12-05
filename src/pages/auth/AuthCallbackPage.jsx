import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthLoadingScreen from "../../components/auth/AuthLoadingScreen.jsx";
import { getDashboardPath } from "../../data/auth.js";
import { useAuth } from "../../hooks/useAuth.js";

const OAUTH_SETTLE_TIMEOUT_MS = 1500;

function hasHashParam(paramName) {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return false;
  return new URLSearchParams(hash).has(paramName);
}

export default function AuthCallbackPage() {
  const { isAuthenticated, profile, role, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const hasOAuthError =
    searchParams.has("error") ||
    searchParams.has("error_description") ||
    hasHashParam("error") ||
    hasHashParam("error_description");

  const hasAuthPayload =
    searchParams.has("code") ||
    hasHashParam("access_token");

  useEffect(() => {
    if (hasOAuthError) {
      navigate("/login?error=oauth", { replace: true });
      return undefined;
    }

    if (loading || (isAuthenticated && !profile)) {
      return undefined;
    }

    if (isAuthenticated) {
      navigate(getDashboardPath(role), { replace: true });
      return undefined;
    }

    if (!hasAuthPayload) {
      navigate("/login?error=oauth", { replace: true });
      return undefined;
    }

    const timeoutId = setTimeout(() => {
      navigate("/login?error=oauth", { replace: true });
    }, OAUTH_SETTLE_TIMEOUT_MS);

    return () => clearTimeout(timeoutId);
  }, [hasAuthPayload, hasOAuthError, isAuthenticated, loading, navigate, profile, role]);

  return <AuthLoadingScreen message="Completando inicio de sesión con Google..." />;
}
