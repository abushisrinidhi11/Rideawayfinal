import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function getDemandColor(score) {
  if (score >= 80) return '#EF4444'; // red
  if (score >= 60) return '#F97316'; // orange
  if (score >= 40) return '#EAB308'; // yellow
  return '#22C55E'; // green
}

function CircleMarkers({ data }) {
  const map = useMap();
  const layersRef = useRef([]);

  useEffect(() => {
    // clear old
    layersRef.current.forEach(l => map.removeLayer(l));
    layersRef.current = [];

    data.forEach(item => {
      if (!item.latitude || !item.longitude) return;
      const color = getDemandColor(item.demandScore);
      const radius = Math.max(3000, (item.demandScore || 50) * 100);

      const circle = L.circle([item.latitude, item.longitude], {
        color,
        fillColor: color,
        fillOpacity: 0.4,
        radius,
        weight: 2,
      }).addTo(map);

      const popupContent = `
        <div style="font-family:sans-serif;min-width:180px">
          <p style="font-weight:bold;font-size:14px;margin:0 0 6px">${item.locationName || item.location || item.city}</p>
          <p style="margin:2px 0;font-size:12px">Demand Score: <strong>${item.demandScore}</strong></p>
          <p style="margin:2px 0;font-size:12px">Revenue: $${(item.revenue || 0).toLocaleString()}</p>
          <p style="margin:2px 0;font-size:12px">Bookings: ${item.bookings || 0}</p>
          <p style="margin:2px 0;font-size:12px">Occupancy: ${item.occupancyRate || 0}%</p>
        </div>
      `;
      circle.bindPopup(popupContent);
      layersRef.current.push(circle);
    });

    return () => {
      layersRef.current.forEach(l => map.removeLayer(l));
    };
  }, [data, map]);

  return null;
}

export default function DemandHeatmapMap({ data, height = '450px' }) {
  const defaultCenter = [20.5937, 78.9629]; // India center
  const validData = data?.filter(d => d.latitude && d.longitude) || [];

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm" style={{ height }}>
      <MapContainer
        center={validData.length > 0 ? [validData[0].latitude, validData[0].longitude] : defaultCenter}
        zoom={validData.length > 0 ? 10 : 5}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarkers data={validData} />
      </MapContainer>
    </div>
  );
}
