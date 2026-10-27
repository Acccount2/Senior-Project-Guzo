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
      light: "bg-gray-50 border-gray-200",
      primary: "bg-blue-500 text-white border-blue-500",
      success: "bg-green-500 text-white border-green-500",
      error: "bg-red-500 text-white border-red-500",
      warning: "bg-yellow-500 text-white border-yellow-500",
      dark: "bg-gray-800 text-white border-gray-800",
    },
    outlined: {
      light: "bg-white border-gray-300",
      primary: "bg-white border-blue-500 text-blue-500",
      success: "bg-white border-green-500 text-green-500",
      error: "bg-white border-red-500 text-red-500",
      warning: "bg-white border-yellow-500 text-yellow-500",
      dark: "bg-white border-gray-800 text-gray-800",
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
