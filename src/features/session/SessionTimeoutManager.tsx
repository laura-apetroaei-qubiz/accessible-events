import { useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";
import { SessionTimeoutModal } from "@/features/session/SessionTimeoutModal";

/**
 * Only render the session timeout manager on authenticated pages
 * (not on /login or /register).
 */
const AUTH_ROUTES = ["/login", "/register"];

export function SessionTimeoutManager() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show the timeout modal on login/register pages
  if (AUTH_ROUTES.includes(location.pathname)) {
    return null;
  }

  const handleExpire = useCallback(() => {
    logout();
    navigate("/login");
  }, [logout, navigate]);

  const { showWarning, secondsLeft, stayLoggedIn } =
    useSessionTimeout(handleExpire);

  return (
    <SessionTimeoutModal
      open={showWarning}
      secondsLeft={secondsLeft}
      onStay={stayLoggedIn}
      onLogout={handleExpire}
    />
  );
}
