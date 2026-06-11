import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { X, Scale } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CompareTray() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();

  if (compareList.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-40 px-4 py-3"
      >
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Scale className="w-5 h-5 text-[#2563EB]" />
            <span>Compare ({compareList.length}/3)</span>
          </div>
          <div className="flex-1 flex gap-3 overflow-x-auto">
            {compareList.map(car => (
              <div key={car._id} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 shrink-0">
                <img src={car.images?.[0]?.url || car.images?.[0]} alt="" className="w-8 h-6 object-cover rounded" />
                <span className="text-xs font-medium text-gray-700 truncate max-w-[120px]">{car.name}</span>
                <button onClick={() => removeFromCompare(car._id)} className="text-gray-400 hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/compare"
              className="bg-[#2563EB] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              Compare Now
            </Link>
            <button onClick={clearCompare} className="text-gray-500 hover:text-red-500 text-sm font-medium px-2">
              Clear
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
