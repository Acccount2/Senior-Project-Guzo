import React from "react";

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  variant = "filled",
  color = "light",
  size = "md",
}) => {
  const baseStyles =
    "rounded-xl shadow-md border transition-all duration-200 w-full";

  const sizeStyles = {
    sm: "p-2 text-sm",
    md: "p-3 text-base",
    lg: "p-4 text-lg",
  };

  const variants = {
    filled: {
      light: "bg-neutral-50 border-neutral-200",
      primary: "bg-info-500 text-white border-info-500",
      success: "bg-success-500 text-white border-success-500",
      error: "bg-danger-500 text-white border-danger-500",
      warning: "bg-yellow-500 text-white border-yellow-500",
      dark: "bg-neutral-800 text-white border-neutral-800",
    },
    outlined: {
      light: "bg-white border-neutral-300",
      primary: "bg-white border-info-500 text-info-500",
      success: "bg-white border-success-500 text-success-500",
      error: "bg-white border-danger-500 text-danger-500",
      warning: "bg-white border-yellow-500 text-yellow-500",
      dark: "bg-white border-neutral-800 text-neutral-800",
    },
  };

  return (
    <div className={`${baseStyles} ${sizeStyles[size]} ${variants[variant][color]}`}>
      {label && <label className="font-semibold mb-1 block">{label}</label>}
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl p-2 border-none bg-transparent focus:outline-none"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value || opt} value={opt.value || opt}>
            {opt.label || opt}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;
