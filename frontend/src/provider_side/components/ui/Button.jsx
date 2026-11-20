// Reusable button for the provider side. It supports several sizes and visual
// variants and shows a spinner while a loading state is active.

import React from 'react';

// Renders a styled button with size, variant, optional icons, and loading state.
const Button = ({
  children,
  size = 'md',
  variant = 'primary',
  startIcon,
  endIcon,
  onClick,
  className = '',
  disabled = false,
  type = 'button',
  loading = false,
  ...props
}) => {
  // Padding and font size for each supported size.
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-3 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  // Background, text, and border styles for each supported variant.
  const variantClasses = {
    primary:
      'bg-primary-500 text-white shadow-sm hover:bg-primary-600 disabled:bg-primary-300 border border-primary-500',
    secondary:
      'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50 disabled:bg-neutral-100 disabled:text-neutral-400',
    danger:
      'bg-danger-500 text-white border border-danger-500 hover:bg-danger-600 disabled:bg-danger-300',
    warning:
      'bg-yellow-500 text-white border border-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-300',
    success:
      'bg-success-500 text-white border border-success-500 hover:bg-success-600 disabled:bg-success-300',
    ghost:
      'bg-transparent text-neutral-700 border border-transparent hover:bg-neutral-100 disabled:text-neutral-400',
    outline:
      'bg-transparent text-primary-600 border border-primary-500 hover:bg-primary-50 disabled:text-primary-300 disabled:border-primary-300',
  };

  return (
    <button
      type={type}
      className={`
        inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${(disabled || loading) ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}
        ${className}
      `}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg
          className="animate-spin h-5 w-5 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          ></path>
        </svg>
      ) : (
        <>
          {startIcon && <span className="flex items-center">{startIcon}</span>}
          {children}
          {endIcon && <span className="flex items-center">{endIcon}</span>}
        </>
      )}
    </button>
  );
};

export default Button;
