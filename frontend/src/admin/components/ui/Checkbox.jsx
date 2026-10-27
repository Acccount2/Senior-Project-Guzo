import React from "react";

const Checkbox = ({
  label,
  name,
  checked,
  onChange,
  size = "md",
  color = "primary",
  disabled = false,
}) => {
  // Sizes
  const sizeStyles = {
    sm: "h-4 w-4 text-sm",
    md: "h-5 w-5 text-base",
    lg: "h-6 w-6 text-lg",
  };

  // Colors (when checked)
  const colorStyles = {
    primary:
      "checked:bg-blue-500 checked:border-blue-500 checked:text-white focus:ring-blue-500",
    success:
      "checked:bg-green-500 checked:border-green-500 checked:text-white focus:ring-green-500",
    error:
      "checked:bg-red-500 checked:border-red-500 checked:text-white focus:ring-red-500",
    warning:
      "checked:bg-yellow-500 checked:border-yellow-500 checked:text-white focus:ring-yellow-500",
    dark: "checked:bg-gray-800 checked:border-gray-800 checked:text-white focus:ring-gray-800",
  };

  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className={`
          appearance-none rounded border border-gray-400 bg-white
          focus:outline-none focus:ring-2 
          ${sizeStyles[size]} ${colorStyles[color]}
          transition-all duration-200
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      />
      {label && <span className="text-gray-800">{label}</span>}
    </label>
  );
};

export default Checkbox;
