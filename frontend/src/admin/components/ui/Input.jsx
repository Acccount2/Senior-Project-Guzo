import React from 'react';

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
  let inputClasses = `
    w-full px-3 py-2 border rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 placeholder:text-gray-400
    ${className}
  `;

  if (disabled) {
    inputClasses += ' bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300';
  } else if (error) {
    inputClasses += ' border-red-300 bg-red-50 text-red-900 placeholder:text-red-400 focus:border-red-500 focus:ring-red-500';
  } else if (success) {
    inputClasses += ' border-green-300 bg-green-50 text-green-900 placeholder:text-green-400 focus:border-green-500 focus:ring-green-500';
  } else {
    inputClasses += ' bg-white text-gray-900 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500';
  }

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {startIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">{startIcon}</span>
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
            <span className="text-gray-400">{endIcon}</span>
          </div>
        )}
      </div>

      {(errorMessage || successMessage) && (
        <p className={`text-xs ${error ? 'text-red-600' : success ? 'text-green-600' : 'text-gray-500'}`}>
          {errorMessage || successMessage}
        </p>
      )}
    </div>
  );
};

export default Input;
