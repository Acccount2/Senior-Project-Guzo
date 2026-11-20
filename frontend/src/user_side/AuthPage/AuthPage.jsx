import React, { useEffect, useState } from 'react';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/context/AuthContext";

// Authentication page. Chooses between the login and register forms and keeps the active tab aligned with the URL.
export const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  // Reads the mode query parameter and maps it to a boolean where true means the login tab.
  const getModeFromQuery = () => {
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode');
    return mode === 'register' ? false : true;
  };
  const [isLogin, setIsLogin] = useState(getModeFromQuery());

  // Recomputes the active tab whenever the URL query changes so browser back and forward still work.
  useEffect(() => {
    setIsLogin(getModeFromQuery());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  // Redirects an already authenticated user straight to the profile page.
  useEffect(() => {
    if (user) {
      navigate("/profile", { replace: true });
    }
  }, [user, navigate]);

  // Renders nothing while the auth context is still resolving the current user.
  if (isLoading) {
    return null;
  }

  return (
    <>
      {isLogin ? (
        <LoginForm onSwitchToRegister={() => {
          setIsLogin(false);
          navigate({ pathname: '/auth', search: '?mode=register' }, { replace: false });
        }} />
      ) : (
        <RegisterForm onSwitchToLogin={() => {
          setIsLogin(true);
          navigate({ pathname: '/auth', search: '?mode=login' }, { replace: false });
        }} />
      )}
    </>
  );
};

export default AuthPage;
