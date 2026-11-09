const Badge = ({
  variant = "light",
  color = "primary",
  size = "md",
  startIcon,
  endIcon,
  children,
}) => {
  const baseStyles =
    "inline-flex items-center px-2.5 py-0.5 justify-center gap-1 rounded-full font-medium";

  // Define size styles
  const sizeStyles = {
    sm: "text-theme-xs",
    md: "text-sm",
  };

  // Define color styles for variants
  const variants = {
    light: {
      primary:
        "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400",
      success:
        "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500",
      error:
        "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500",
      warning:
        "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400",
      info: "bg-info-light-50 text-info-light-500 dark:bg-info-light-500/15 dark:text-info-light-500",
      light: "bg-neutral-100 text-neutral-700 dark:bg-white/5 dark:text-white/80",
      dark: "bg-neutral-500 text-white dark:bg-white/5 dark:text-white",
    },
    solid: {
      primary: "bg-brand-500 text-white dark:text-white",
      success: "bg-success-500 text-white dark:text-white",
      error: "bg-error-500 text-white dark:text-white",
      warning: "bg-warning-500 text-white dark:text-white",
      info: "bg-info-light-500 text-white dark:text-white",
      light: "bg-neutral-400 dark:bg-white/5 text-white dark:text-white/80",
      dark: "bg-neutral-700 text-white dark:text-white",
    },
  };

  // Ensure variant is valid, fallback to 'light' if invalid
  const validVariant = variants[variant] ? variant : "light";
  const sizeClass = sizeStyles[size];
  const colorStyles = variants[validVariant][color];

  return (
    <span className={`${baseStyles} ${sizeClass} ${colorStyles}`}>
      {startIcon && <span className="mr-1">{startIcon}</span>}
      {children}
      {endIcon && <span className="ml-1">{endIcon}</span>}
    </span>
  );
};

export default Badge;