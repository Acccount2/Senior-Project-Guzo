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
    "bg-white rounded-xl shadow-md overflow-hidden border border-neutral-200 transition-all duration-200";

  // Define size styles
  const sizeStyles = {
    sm: "p-3 text-sm",
    md: "p-4 text-base",
    lg: "p-6 text-lg",
  };

  // Define color styles for variants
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