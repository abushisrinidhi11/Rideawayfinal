import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, X, Mic, Loader2 } from 'lucide-react';
import api from '../api/axios';

export default function SmartSearch({ onSearch, defaultValue = '' }) {
  const [query, setQuery] = useState(defaultValue);
  const [parsed, setParsed] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);

  const examples = [
    'SUV under ₹3000 in Hyderabad',
    'Automatic sedan for family trip',
    'Luxury car premium budget',
    '7 seater diesel near Bangalore',
    'Honda automatic under 2500'
  ];

  // Debounced search: triggers 500ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length > 2) {
        performSearch(query);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const performSearch = async (searchQuery) => {
    setIsSearching(true);
    setError(null);
    try {
      // Trigger the search callback provided by parent
      onSearch(searchQuery);
    } catch (err) {
      setError('Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleInput = (text) => {
    setQuery(text);
    setError(null);
    if (text.length > 3) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    // Immediate search on Enter key press
    performSearch(query);
  };

  const applyExample = (ex) => {
    setQuery(ex);
    setShowSuggestions(false);
    performSearch(ex);
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-[#2563EB] focus-within:border-transparent transition shadow-sm">
          <Sparkles className="w-4 h-4 text-violet-500 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleInput(e.target.value)}
            onFocus={() => query.length > 0 && setShowSuggestions(true)}
            placeholder="Try: 'SUV under ₹3000 in Hyderabad'..."
            className="flex-1 bg-transparent outline-none text-sm text-[#0F172A] placeholder-gray-400"
          />
          {query && (
            <button type="button" onClick={() => { setQuery(''); setShowSuggestions(false); }}
              className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
          <button type="submit" disabled={isSearching} className="bg-[#2563EB] text-white rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-blue-700 transition flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed">
            {isSearching ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />} {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="absolute z-30 w-full mt-2 bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-red-600 text-xs"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="absolute z-30 w-full mt-2 bg-white rounded-xl border border-gray-100 shadow-xl p-4"
          >
            <p className="text-xs text-gray-500 mb-2 font-medium">Try these smart searches:</p>
            <div className="flex flex-wrap gap-2">
              {examples.map((ex, i) => (
                <button key={i} onClick={() => applyExample(ex)}
                  className="text-xs bg-violet-50 text-violet-700 px-3 py-1.5 rounded-lg hover:bg-violet-100 transition font-medium">
                  {ex}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
