import { motion } from 'framer-motion';
import { Car } from 'lucide-react';

/**
 * PageLoader Component
 * 
 * Used as fallback for React.lazy route loading.
 * Displays a professional loading spinner with RideAway branding.
 * Responsive design with glassmorphism effect.
 */
export default function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-4"
      >
        {/* Spinning Car Icon */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-[#2563EB] to-[#10B981] flex items-center justify-center shadow-lg"
        >
          <Car className="w-8 h-8 text-white" />
        </motion.div>

        {/* Loading Text */}
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl font-semibold text-[#0F172A] dark:text-white"
          >
            RideAway
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-sm text-gray-500 dark:text-gray-400"
          >
            Loading your experience...
          </motion.p>
        </div>

        {/* Loading Dots */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex gap-2"
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -8, 0],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.1,
                ease: "easeInOut"
              }}
              className="w-2 h-2 rounded-full bg-[#2563EB]"
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
