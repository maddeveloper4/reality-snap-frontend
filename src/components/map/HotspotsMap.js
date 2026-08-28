import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { FiTrendingUp, FiList } from 'react-icons/fi';

// Component to dynamically fit bounds
function MapBounds({ hotspots }) {
  const map = useMap();
  useEffect(() => {
    if (hotspots && hotspots.length > 0) {
      const bounds = L.latLngBounds();
      let hasValidCoords = false;
      hotspots.forEach(h => {
        if (h.centroid && h.centroid.length === 2) {
          bounds.extend([h.centroid[1], h.centroid[0]]); // Leaflet uses [lat, lng]
          hasValidCoords = true;
        }
      });
      if (hasValidCoords) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      }
    }
  }, [hotspots, map]);
  return null;
}

const getHeatColor = (heatLevel) => {
  if (heatLevel === 'high') return '#ef4444'; // red-500
  if (heatLevel === 'medium') return '#f97316'; // orange-500
  return '#eab308'; // yellow-500
};

export default function HotspotsMap({ hotspots = [] }) {
  const center = [17.4065, 78.4772]; // Default Hyderabad center

  // Format price helper
  const formatPrice = (value) => {
    if (!value) return '₹0';
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
    return `₹${value.toLocaleString()}`;
  };

  return (
    <div className="w-full h-full relative z-0 overflow-hidden">
      <MapContainer 
        center={center} 
        zoom={11} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        {/* Dark theme tile layer for better heatmap contrast */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {hotspots.map((spot, i) => {
          if (!spot.centroid || spot.centroid.length < 2) return null;
          const color = getHeatColor(spot.heatLevel);
          // Scale radius by intensity score (0-100)
          const radius = Math.max(15, (spot.demandIntensityScore / 100) * 40);
          
          return (
            <CircleMarker
              key={i}
              center={[spot.centroid[1], spot.centroid[0]]}
              radius={radius}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: 0.5,
                weight: 2
              }}
            >
              <Popup className="hotspot-popup">
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1">{spot.locality}</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full text-white" style={{ backgroundColor: color }}>
                      {spot.heatLevel} Heat
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Score: {spot.demandIntensityScore}</span>
                  </div>
                  
                  <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-1">
                      <span className="flex items-center gap-1"><FiList size={12}/> Listings:</span>
                      <span className="font-bold text-slate-900 dark:text-white">{spot.totalListings}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/50 pb-1">
                      <span className="flex items-center gap-1"><FiTrendingUp size={12}/> Avg Price:</span>
                      <span className="font-bold text-slate-900 dark:text-white">{formatPrice(spot.avgPrice)}</span>
                    </div>
                    <div className="flex justify-between pb-1">
                      <span>Avg Price/SqFt:</span>
                      <span className="font-bold text-brand-600">₹{spot.avgPriceSqFt.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
        
        <MapBounds hotspots={hotspots} />
      </MapContainer>
      
      <style jsx global>{`
        .hotspot-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          overflow: hidden;
          padding: 0;
        }
        .hotspot-popup .leaflet-popup-content {
          margin: 0;
        }
      `}</style>
    </div>
  );
}
