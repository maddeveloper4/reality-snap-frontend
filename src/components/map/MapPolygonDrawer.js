import { useState, useEffect, useRef, useMemo } from 'react';
import Map, { Marker, Source, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as maplibregl from 'maplibre-gl';
import { Trash2, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';

if (typeof window !== 'undefined') {
  maplibregl.setWorkerUrl("/maplibre-worker.js");
}

export default function MapPolygonDrawer({ 
  initialPoints = [], 
  onChange, 
  onPointChange,
  center = [17.4065, 78.4772] 
}) {
  const [points, setPoints] = useState(initialPoints);
  const [isDrawing, setIsDrawing] = useState(true);
  const mapRef = useRef(null);
  
  const [viewState, setViewState] = useState({
    longitude: center[1],
    latitude: center[0],
    zoom: 12
  });

  const lastReportedPoint = useRef(null);
  useEffect(() => {
    if (points.length > 0 && onPointChange) {
      const p = points[0];
      const str = `${p[0]},${p[1]}`;
      if (lastReportedPoint.current !== str) {
        lastReportedPoint.current = str;
        onPointChange([p[0], p[1]]);
      }
    }
  }, [points, onPointChange]);

  useEffect(() => {
    if (initialPoints && initialPoints.length > 0 && mapRef.current) {
      const bounds = new maplibregl.LngLatBounds();
      initialPoints.forEach(p => bounds.extend([p[1], p[0]])); // MapLibre takes [lng, lat]
      mapRef.current.fitBounds(bounds, { padding: 50, duration: 1000 });
    }
  }, [initialPoints]);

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
        setViewState(prev => ({
          ...prev,
          latitude,
          longitude,
          zoom: 16
        }));
      },
      (error) => {
        toast.error("Could not get your location. Please check browser permissions.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleMapClick = (e) => {
    if (!isDrawing) return;
    const newPoints = [...points, [e.lngLat.lat, e.lngLat.lng]];
    setPoints(newPoints);
    if (onChange) onChange(newPoints);
  };

  const handleMarkerDragEnd = (e, index) => {
    if (!isDrawing) return;
    const newPoints = [...points];
    newPoints[index] = [e.lngLat.lat, e.lngLat.lng];
    setPoints(newPoints);
    if (onChange) onChange(newPoints);
  };

  const polygonData = useMemo(() => {
    if (points.length < 3) return null;
    const coordinates = points.map(p => [p[1], p[0]]); // [lng, lat]
    // Close the polygon
    coordinates.push(coordinates[0]);
    return {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [coordinates]
      }
    };
  }, [points]);

  return (
    <div className="w-full relative border border-slate-200 dark:border-white/5 rounded-xl overflow-hidden shadow-sm" style={{ height: '400px' }}>
      <div className="absolute top-4 right-4 z-[400] flex gap-2">
        <button 
          type="button"
          onClick={handleLocate}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#14223A] text-slate-700 dark:text-white rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium border border-slate-200 dark:border-white/5"
          title="Find my location"
        >
          <Navigation size={14} /> Locate Me
        </button>
        <button 
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#14223A] text-red-600 rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-800/50 text-sm font-medium border border-slate-200 dark:border-white/5"
        >
          <Trash2 size={14} /> Clear
        </button>
        {isDrawing && points.length >= 3 && (
          <button 
            type="button"
            onClick={handleFinish}
            className="px-3 py-1.5 bg-brand-600 text-white rounded-lg shadow-md hover:bg-brand-700 text-sm font-medium z-[400]"
          >
            Finish Shape
          </button>
        )}
      </div>

      <div className="absolute top-4 left-4 z-[400] bg-white dark:bg-[#101D33] backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm text-sm font-medium text-slate-700 dark:text-[#B4BFBA] pointer-events-none">
        {isDrawing 
          ? (points.length === 0 ? "Click on map to start drawing property boundary" : "Click to add corner points") 
          : "Boundary finalized"}
      </div>

      <Map
        ref={mapRef}
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
        onClick={handleMapClick}
        style={{ width: '100%', height: '100%' }}
      >
        {points.map((p, i) => (
          <Marker 
            key={i} 
            latitude={p[0]} 
            longitude={p[1]} 
            draggable={isDrawing}
            onDragEnd={(e) => handleMarkerDragEnd(e, i)}
          >
            <div 
              style={{
                width: '12px',
                height: '12px',
                backgroundColor: '#4f46e5',
                borderRadius: '50%',
                border: '2px solid white',
                opacity: isDrawing ? 1 : 0.5,
                cursor: isDrawing ? 'grab' : 'default'
              }}
            />
          </Marker>
        ))}

        {polygonData && (
          <Source type="geojson" data={polygonData}>
            <Layer
              id="polygon-fill"
              type="fill"
              paint={{
                'fill-color': '#4f46e5',
                'fill-opacity': 0.2
              }}
            />
            <Layer
              id="polygon-outline"
              type="line"
              paint={{
                'line-color': '#4f46e5',
                'line-width': 2
              }}
            />
          </Source>
        )}
      </Map>
    </div>
  );
}
