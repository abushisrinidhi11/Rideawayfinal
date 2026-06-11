import { motion } from 'framer-motion';

const orbs = [
  { size: 400, color: 'rgba(37, 99, 235, 0.12)', x: '10%', y: '20%', duration: 20 },
  { size: 300, color: 'rgba(139, 92, 246, 0.10)', x: '70%', y: '60%', duration: 25 },
  { size: 350, color: 'rgba(236, 72, 153, 0.08)', x: '40%', y: '80%', duration: 22 },
  { size: 250, color: 'rgba(16, 185, 129, 0.10)', x: '85%', y: '15%', duration: 18 },
  { size: 200, color: 'rgba(245, 158, 11, 0.08)', x: '20%', y: '70%', duration: 28 },
];

export default function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {orbs.map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl"
          style={{
            width: orb.size,
            height: orb.size,
            background: orb.color,
            left: orb.x,
            top: orb.y,
            filter: 'blur(80px)'
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 30, 0],
            scale: [1, 1.1, 0.9, 1]
          }}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  );
}
