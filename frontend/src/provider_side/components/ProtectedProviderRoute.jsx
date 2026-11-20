// Guards provider pages. It waits for the auth state to settle, redirects
// visitors who are not signed in, and blocks users whose role cannot access the
// provider portal.

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../shared/context/AuthContext';

// Wraps children and only renders them for authenticated providers or admins.
const ProtectedProviderRoute = ({ children, fallback = null }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Show a spinner while the auth state is still loading.
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-neutral-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Send guests to the login screen and remember where they came from.
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Only providers and admins may enter the provider portal.
  const hasRequiredRole = () => {
    const userRole = user.role?.toLowerCase();
    return userRole === 'provider' || userRole === 'admin';
  };

  if (!hasRequiredRole()) {
    // Render the provided fallback or a built in access denied screen.
    return fallback || (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-danger-100">
            <svg className="h-6 w-6 text-danger-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-neutral-900">Access Denied</h3>
          <p className="mt-1 text-sm text-neutral-500">
            You don't have permission to access this page.
          </p>
          <div className="mt-6">
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedProviderRoute;
