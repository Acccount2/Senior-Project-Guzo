import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/context/AuthContext";

// Landing point after an OAuth redirect. Reads the token from the URL and finishes the authentication handshake.
const AuthSuccess = () => {
  const navigate = useNavigate();
  const { authenticateWithToken } = useAuth();
  const [loading, setLoading] = useState(true);

  // Runs once on mount to exchange the URL token for a session, then routes the user onward.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      (async () => {
        try {
          await authenticateWithToken(token);
          navigate("/profile", { replace: true });
        } catch (err) {
          console.error("OAuth completion failed:", err);
          navigate("/auth");
          alert("Failed to complete login");
        }
      })();
    } else {
        navigate("/auth");
        alert("Token is missing");
    }
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-lg font-medium">Logging you in...</p>
    </div>
  );
};

export default AuthSuccess;
