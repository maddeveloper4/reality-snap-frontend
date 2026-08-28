import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, useMapEvents, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { FiTrash2, FiNavigation } from 'react-icons/fi';
import toast from 'react-hot-toast';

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
  const [map, setMap] = useState(null);

  // When points change, try to extract a centroid or first point
  const lastReportedPoint = useRef(null);
  useEffect(() => {
    if (points.length > 0 && onPointChange) {
      // Just use the first point as the main coordinate for simplicity
      const p = points[0];
      const str = `${p[0]},${p[1]}`;
      if (lastReportedPoint.current !== str) {
        lastReportedPoint.current = str;
        onPointChange([p[0], p[1]]);
      }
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

  const handleLocate = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        if (map) {
          map.flyTo([latitude, longitude], 16);
        }
      },
      (error) => {
        toast.error("Could not get your location. Please check browser permissions.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="w-full relative border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm" style={{ height: '400px' }}>
      {/* Control overlay */}
      <div className="absolute top-4 right-4 z-[400] flex gap-2">
        <button 
          type="button"
          onClick={handleLocate}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium border border-slate-200 dark:border-slate-700"
          title="Find my location"
        >
          <FiNavigation size={14} /> Locate Me
        </button>
        <button 
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 text-red-600 rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-800/50 text-sm font-medium border border-slate-200 dark:border-slate-700"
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

      <div className="absolute top-4 left-4 z-[400] bg-white dark:bg-slate-900/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm text-sm font-medium text-slate-700 dark:text-slate-300 pointer-events-none">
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
        ref={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapClickHandler 
          points={points} 
          setPoints={setPoints} 
          isDrawing={isDrawing} 
          onChange={onChange} 
        />
        
        <MapFitter boundsPoints={initialPoints} />
        
        {points.length > 0 && (
          <>
            {points.map((p, i) => (
              <Marker 
                key={i} 
                position={p} 
                draggable={isDrawing}
                opacity={isDrawing ? 1 : 0.5} 
                eventHandlers={{
                  dragend: (e) => {
                    const marker = e.target;
                    const position = marker.getLatLng();
                    const newPoints = [...points];
                    newPoints[i] = [position.lat, position.lng];
                    setPoints(newPoints);
                    if (onChange) onChange(newPoints);
                  }
                }}
              />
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
