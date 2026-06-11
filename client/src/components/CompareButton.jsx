import { useCompare } from '../context/CompareContext';
import { Scale, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CompareButton({ car, className = '' }) {
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();
  const inCompare = isInCompare(car._id);

  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      removeFromCompare(car._id);
      toast.success('Removed from compare');
    } else {
      addToCompare(car);
      toast.success('Added to compare');
    }
  };

  return (
    <button
      onClick={toggle}
      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
        inCompare
          ? 'bg-green-100 text-green-700 hover:bg-green-200'
          : 'bg-white/90 backdrop-blur text-gray-700 hover:bg-white border border-gray-200'
      } ${className}`}
    >
      {inCompare ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
      {inCompare ? 'Added' : 'Compare'}
    </button>
  );
}
