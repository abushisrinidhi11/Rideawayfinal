import { motion } from 'framer-motion';

const SkeletonLoader = ({ count = 3, variant = 'card', className = '' }) => {
  const shimmer = {
    initial: { backgroundPosition: '200% center' },
    animate: { backgroundPosition: '-200% center' },
    transition: { duration: 2, repeat: Infinity, ease: 'linear' },
  };

  const baseClass = `
    bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200
    dark:from-gray-700 dark:via-gray-600 dark:to-gray-700
    bg-[length:200%_100%]
  `;

  const variants = {
    card: `${baseClass} rounded-lg h-48 mb-4`,
    line: `${baseClass} rounded h-4 mb-3`,
    circle: `${baseClass} rounded-full w-12 h-12`,
    text: `${baseClass} rounded h-6 mb-2`,
  };

  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className={variants[variant]}
          {...shimmer}
        />
      ))}
    </div>
  );
};

export default SkeletonLoader;
