import { motion } from 'framer-motion';
import { colors, borderRadius, spacing, shadows, transitions } from '../styles/designTokens';

const Card = ({
  children,
  className = '',
  interactive = false,
  padding = 'p-6',
  variant = 'default',
  ...props
}) => {
  const baseStyles = `
    bg-white dark:bg-gray-800/60
    border border-gray-100 dark:border-gray-700/50
    rounded-xl shadow-sm
    transition-all duration-200
    overflow-hidden
  `;

  const interactiveStyles = interactive ? `
    cursor-pointer
    hover:shadow-lg hover:border-gray-200 dark:hover:border-gray-600
    hover:translate-y-[-2px]
  ` : '';

  const variants = {
    default: baseStyles,
    elevated: `${baseStyles} shadow-md hover:shadow-lg`,
    flat: `${baseStyles} shadow-none border-gray-200 dark:border-gray-700`,
    gradient: `${baseStyles} bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20`,
  };

  const finalClassName = `${variants[variant]} ${interactiveStyles} ${padding} ${className}`;

  return (
    <motion.div
      className={finalClassName}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      whileHover={interactive ? { y: -2 } : {}}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
