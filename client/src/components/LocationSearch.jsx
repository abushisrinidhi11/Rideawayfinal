import { useState } from 'react';
import { Search, MapPin, Crosshair, Loader2 } from 'lucide-react';
import api from '../api/axios';

export default function LocationSearch({ onSelect, defaultValue = '', placeholder = 'Search location...' }) {
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  const search = async (text) => {
    if (!text || text.length < 3) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await api.get(`/geocode/search?q=${encodeURIComponent(text)}`);
      setResults(res.data || []);
    } catch { setResults([]); }
    finally { setLoading(false); }
  };

  const handleSelect = (place) => {
    setQuery(place.display_name);
    setResults([]);
    onSelect({
      address: place.display_name,
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
    });
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await api.get(`/geocode/reverse?lat=${latitude}&lon=${longitude}`);
          const data = res.data;
          const address = data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          setQuery(address);
          setResults([]);
          onSelect({ address, lat: latitude, lng: longitude });
        } catch {
          setQuery(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          onSelect({ address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`, lat: latitude, lng: longitude });
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        setGeoLoading(false);
        alert('Unable to retrieve your location: ' + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="relative">
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); search(e.target.value); }}
            placeholder={placeholder}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm"
          />
          {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 animate-spin" />}
        </div>
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={geoLoading}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-blue-50 text-[#2563EB] text-xs font-medium hover:bg-blue-100 transition disabled:opacity-50"
          title="Use my current location"
        >
          {geoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">Current</span>
        </button>
      </div>
      {results.length > 0 && (
        <div className="absolute z-20 w-full mt-1 bg-white border border-gray-100 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {results.map((r) => (
            <button key={r.place_id} type="button" onClick={() => handleSelect(r)}
              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition">
              {r.display_name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
