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
      "checked:bg-info-500 checked:border-info-500 checked:text-white focus:ring-info-500",
    success:
      "checked:bg-success-500 checked:border-success-500 checked:text-white focus:ring-success-500",
    error:
      "checked:bg-danger-500 checked:border-danger-500 checked:text-white focus:ring-danger-500",
    warning:
      "checked:bg-yellow-500 checked:border-yellow-500 checked:text-white focus:ring-yellow-500",
    dark: "checked:bg-neutral-800 checked:border-neutral-800 checked:text-white focus:ring-neutral-800",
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
          appearance-none rounded border border-neutral-400 bg-white
          focus:outline-none focus:ring-2 
          ${sizeStyles[size]} ${colorStyles[color]}
          transition-all duration-200
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      />
      {label && <span className="text-neutral-800">{label}</span>}
    </label>
  );
};

export default Checkbox;
