import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, useMapEvents, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { FiTrash2 } from 'react-icons/fi';

// Fix Leaflet's default icon path issues with Next.js/Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map clicks and drawing
function MapClickHandler({ points, setPoints, isDrawing, onChange }) {
  useMapEvents({
    click(e) {
      if (!isDrawing) return;
      const newPoints = [...points, [e.latlng.lat, e.latlng.lng]];
      setPoints(newPoints);
      
      // Update parent
      if (onChange) {
        onChange(newPoints);
      }
    },
  });
  return null;
}

// Component to fit map to points
function MapFitter({ boundsPoints }) {
  const map = useMap();
  useEffect(() => {
    if (boundsPoints && boundsPoints.length > 0) {
      try {
        map.fitBounds(L.latLngBounds(boundsPoints), { padding: [50, 50] });
      } catch (e) {}
    }
  }, [map, boundsPoints]);
  return null;
}

export default function MapPolygonDrawer({ 
  initialPoints = [], 
  onChange, 
  onPointChange, // Optional callback to set main point (lat/lng)
  center = [17.4065, 78.4772] // Default to Hyderabad
}) {
  const [points, setPoints] = useState(initialPoints);
  const [isDrawing, setIsDrawing] = useState(true);

  // When points change, try to extract a centroid or first point
  useEffect(() => {
    if (points.length > 0 && onPointChange) {
      // Just use the first point as the main coordinate for simplicity
      onPointChange([points[0][0], points[0][1]]);
    }
  }, [points, onPointChange]);

  const handleClear = () => {
    setPoints([]);
    setIsDrawing(true);
    if (onChange) onChange([]);
  };

  const handleFinish = () => {
    setIsDrawing(false);
  };

  return (
    <div className="w-full relative border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm" style={{ height: '400px' }}>
      {/* Control overlay */}
      <div className="absolute top-4 right-4 z-[400] flex gap-2">
        <button 
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-red-600 rounded-lg shadow-md hover:bg-slate-50 text-sm font-medium"
        >
          <FiTrash2 size={14} /> Clear
        </button>
        {isDrawing && points.length >= 3 && (
          <button 
            type="button"
            onClick={handleFinish}
            className="px-3 py-1.5 bg-brand-600 text-white rounded-lg shadow-md hover:bg-brand-700 text-sm font-medium"
          >
            Finish Shape
          </button>
        )}
      </div>

      <div className="absolute top-4 left-4 z-[400] bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm text-sm font-medium text-slate-700 pointer-events-none">
        {isDrawing 
          ? (points.length === 0 ? "Click on map to start drawing property boundary" : "Click to add corner points") 
          : "Boundary finalized"}
      </div>

      <MapContainer 
        center={center} 
        zoom={12} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <MapClickHandler 
          points={points} 
          setPoints={setPoints} 
          isDrawing={isDrawing} 
          onChange={onChange} 
        />
        
        <MapFitter boundsPoints={initialPoints} />
          setPoints={setPoints} 
          isDrawing={isDrawing} 
          onChange={onChange} 
        />
        
        {points.length > 0 && (
          <>
            {points.map((p, i) => (
              <Marker key={i} position={p} opacity={isDrawing ? 1 : 0.5} />
            ))}
            {points.length >= 3 && (
              <Polygon positions={points} color="#4f46e5" fillColor="#4f46e5" fillOpacity={0.2} />
            )}
          </>
        )}
      </MapContainer>
    </div>
  );
}
