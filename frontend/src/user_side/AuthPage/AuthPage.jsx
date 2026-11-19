import React, { useEffect, useState } from 'react';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/context/AuthContext";

export const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  // Initialize tab from query param (mode=login|register)
  const getModeFromQuery = () => {
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode');
    return mode === 'register' ? false : true; // false => register, true => login
  };
  const [isLogin, setIsLogin] = useState(getModeFromQuery());

  // Keep state in sync when URL changes (back/forward)
  useEffect(() => {
    setIsLogin(getModeFromQuery());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  useEffect(() => {
    if (user) {
      navigate("/profile", { replace: true });
    }
  }, [user, navigate]);

  // While the auth context is loading the user, don't render the form
  if (isLoading) {
    return null; // or a loading spinner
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