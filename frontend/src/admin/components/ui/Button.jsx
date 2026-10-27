import React from 'react';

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
  // Size Classes
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-3 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  // Variant Classes
  const variantClasses = {
    primary:
      'bg-emerald-500 text-white shadow-sm hover:bg-emerald-600 disabled:bg-emerald-300 border border-emerald-500',
    secondary:
      'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400',
    danger:
      'bg-red-500 text-white border border-red-500 hover:bg-red-600 disabled:bg-red-300',
    warning:
      'bg-yellow-500 text-white border border-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-300',
    success:
      'bg-green-500 text-white border border-green-500 hover:bg-green-600 disabled:bg-green-300',
    ghost:
      'bg-transparent text-gray-700 border border-transparent hover:bg-gray-100 disabled:text-gray-400',
    outline:
      'bg-transparent text-emerald-600 border border-emerald-500 hover:bg-emerald-50 disabled:text-emerald-300 disabled:border-emerald-300',
  };

  return (
    <button
      type={type}
      className={`
        inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500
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
