import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';
import AIChatWindow from './AIChatWindow';

export default function AIFloatingButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [context, setContext] = useState({ page: '', carId: '' });

  useEffect(() => {
    const updateContext = () => {
      const path = window.location.pathname;
      const segments = path.split('/');
      const page = segments[1] || 'home';
      const carId = segments[1] === 'cars' && segments[2] ? segments[2] : '';
      setContext({ page, carId });
    };
    updateContext();
    window.addEventListener('popstate', updateContext);
    return () => window.removeEventListener('popstate', updateContext);
  }, []);

  useEffect(() => {
    let lastPath = window.location.pathname;
    const observer = new MutationObserver(() => {
      if (window.location.pathname !== lastPath) {
        lastPath = window.location.pathname;
        const segments = lastPath.split('/');
        const page = segments[1] || 'home';
        const carId = segments[1] === 'cars' && segments[2] ? segments[2] : '';
        setContext({ page, carId });
      }
    });
    observer.observe(document, { subtree: true, childList: true });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Floating Button + Tooltip Wrapper */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Tooltip */}
            <AnimatePresence>
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="absolute right-16 top-1/2 -translate-y-1/2 bg-[#0F172A] text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap pointer-events-none"
                >
                  Ask RideAway AI
                  <span className="absolute right-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-[#0F172A] rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(true)}
              className="w-14 h-14 rounded-full flex items-center justify-center shadow-2xl relative"
              style={{
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%)',
                boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4), 0 0 0 4px rgba(139, 92, 246, 0.15)'
              }}
            >
              <span className="absolute inset-0 rounded-full bg-violet-500/20 animate-ping" />
              <span className="absolute inset-0 rounded-full bg-violet-500/10 animate-pulse" />
              <Bot className="w-6 h-6 text-white relative z-10" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <AIChatWindow
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            context={context}
          />
        )}
      </AnimatePresence>
    </>
  );
}
