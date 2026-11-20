// Reusable text input for the provider side. It renders an optional label,
// optional start and end icons, and success or error styling with a message.

import React from 'react';

// Renders a labelled input with icons and validation styling.
const Input = ({
  type = 'text',
  id,
  name,
  placeholder,
  value,
  onChange,
  className = '',
  min,
  max,
  step,
  disabled = false,
  required = false,
  success = false,
  error = false,
  errorMessage,
  successMessage,
  label,
  startIcon,
  endIcon,
  ...props
}) => {
  // Base classes shared by every state, then extended by the state below.
  let inputClasses = `
    w-full px-3 py-2 border rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 placeholder:text-neutral-400
    ${className}
  `;

  // Extend the base classes for the disabled, error, success, or default state.
  if (disabled) {
    inputClasses += ' bg-neutral-100 text-neutral-500 cursor-not-allowed border-neutral-300';
  } else if (error) {
    inputClasses += ' border-danger-300 bg-danger-50 text-danger-900 placeholder:text-danger-400 focus:border-danger-500 focus:ring-danger-500';
  } else if (success) {
    inputClasses += ' border-success-300 bg-success-50 text-success-900 placeholder:text-success-400 focus:border-success-500 focus:ring-success-500';
  } else {
    inputClasses += ' bg-white text-neutral-900 border-neutral-300 focus:border-primary-500 focus:ring-primary-500';
  }

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-neutral-700">
          {label}
          {required && <span className="text-danger-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {startIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-neutral-400">{startIcon}</span>
          </div>
        )}

        <input
          type={type}
          id={id}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          required={required}
          className={`${inputClasses} ${startIcon ? 'pl-10' : ''} ${endIcon ? 'pr-10' : ''}`}
          {...props}
        />

        {endIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <span className="text-neutral-400">{endIcon}</span>
          </div>
        )}
      </div>

      {(errorMessage || successMessage) && (
        <p className={`text-xs ${error ? 'text-danger-600' : success ? 'text-success-600' : 'text-neutral-500'}`}>
          {errorMessage || successMessage}
        </p>
      )}
    </div>
  );
};

export default Input;
