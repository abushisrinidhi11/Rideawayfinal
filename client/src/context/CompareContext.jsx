import { createContext, useContext, useState, useCallback } from 'react';

const CompareContext = createContext();

export function CompareProvider({ children }) {
  const [compareList, setCompareList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rideaway_compare')) || [];
    } catch { return []; }
  });

  const save = (list) => {
    localStorage.setItem('rideaway_compare', JSON.stringify(list));
    setCompareList(list);
  };

  const addToCompare = useCallback((car) => {
    setCompareList(prev => {
      if (prev.find(c => c._id === car._id)) return prev;
      if (prev.length >= 3) {
        const next = [...prev.slice(1), car];
        save(next);
        return next;
      }
      const next = [...prev, car];
      save(next);
      return next;
    });
  }, []);

  const removeFromCompare = useCallback((carId) => {
    setCompareList(prev => {
      const next = prev.filter(c => c._id !== carId);
      save(next);
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    save([]);
  }, []);

  const isInCompare = useCallback((carId) => compareList.some(c => c._id === carId), [compareList]);

  return (
    <CompareContext.Provider value={{ compareList, addToCompare, removeFromCompare, clearCompare, isInCompare }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}
