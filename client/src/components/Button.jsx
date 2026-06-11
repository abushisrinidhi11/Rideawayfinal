import { motion } from 'framer-motion';
import { colors, borderRadius, spacing, transitions } from '../styles/designTokens';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) => {
  const baseStyles = `
    inline-flex items-center justify-center gap-2
    font-medium rounded-lg transition-all duration-200
    cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
    focus:outline-none focus:ring-2 focus:ring-offset-2
  `;

  const variants = {
    primary: `
      bg-[${colors.primary}] text-white
      hover:bg-[${colors.primaryHover}] active:bg-[${colors.primaryDark}]
      shadow-md hover:shadow-lg
      focus:ring-[${colors.primary}]
    `,
    secondary: `
      bg-[${colors.secondaryLight}] text-[${colors.textPrimary}]
      hover:bg-[${colors.secondaryLighter}]
      shadow-sm
      focus:ring-[${colors.secondary}]
    `,
    outline: `
      border-2 border-[${colors.border}] text-[${colors.textPrimary}]
      hover:bg-[${colors.backgroundSecondary}]
      focus:ring-[${colors.primary}]
    `,
    ghost: `
      text-[${colors.primary}]
      hover:bg-[${colors.primaryLight}]
      focus:ring-[${colors.primary}]
    `,
    danger: `
      bg-[${colors.danger}] text-white
      hover:bg-[${colors.dangerDark}]
      shadow-md hover:shadow-lg
      focus:ring-[${colors.danger}]
    `,
    success: `
      bg-[${colors.success}] text-white
      hover:bg-[${colors.successDark}]
      shadow-md hover:shadow-lg
      focus:ring-[${colors.success}]
    `,
  };

  const sizes = {
    sm: `px-3 py-2 text-sm`,
    md: `px-4 py-2.5 text-base`,
    lg: `px-6 py-3 text-lg`,
  };

  const finalClassName = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`;

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={finalClassName}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      {...props}
    >
      {loading ? (
        <>
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          {children}
        </>
      ) : (
        children
      )}
    </motion.button>
  );
};

export default Button;
