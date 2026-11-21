import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/context/AuthContext";

// Landing point after an OAuth redirect. The backend has already set the refresh
// cookie, so this page exchanges it for an access token and routes the user on.
const AuthSuccess = () => {
  const navigate = useNavigate();
  const { restoreSession } = useAuth();
  const hasRunRef = useRef(false);

  // Runs once on mount to finish the authentication handshake and route onward.
  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const failed = params.get("error");

    (async () => {
      if (failed) {
        navigate("/auth", { replace: true });
        return;
      }

      const user = await restoreSession();

      if (!user) {
        navigate("/auth", { replace: true });
        return;
      }

      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (user.role === "provider") {
        navigate("/provider/dashboard", { replace: true });
      } else {
        navigate("/profile", { replace: true });
      }
    })();
  }, [navigate, restoreSession]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-lg font-medium">Logging you in...</p>
    </div>
  );
};

export default AuthSuccess;
