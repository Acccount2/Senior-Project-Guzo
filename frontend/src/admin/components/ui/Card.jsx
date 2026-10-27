const Card = ({
  variant = "filled",
  color = "light",
  size = "md",
  header,
  footer,
  startIcon,
  endIcon,
  children,
}) => {
  const baseStyles =
    "bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 transition-all duration-200";

  // Define size styles
  const sizeStyles = {
    sm: "p-3 text-sm",
    md: "p-4 text-base",
    lg: "p-6 text-lg",
  };

  // Define color styles for variants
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

  // Get styles based on size and color variant
  const sizeClass = sizeStyles[size];
  const colorStyles = variants[variant][color];

  return (
    <div className={`${baseStyles} ${sizeClass} ${colorStyles}`}>
      {(header || startIcon) && (
        <div className="flex items-center justify-between mb-3">
          {startIcon && <span className="mr-2">{startIcon}</span>}
          {header && <h3 className="font-semibold">{header}</h3>}
        </div>
      )}
      {children}
      {(footer || endIcon) && (
        <div className="flex items-center justify-between mt-3">
          {footer && <p className="text-sm">{footer}</p>}
          {endIcon && <span className="ml-2">{endIcon}</span>}
        </div>
      )}
    </div>
  );
};

export default Card;