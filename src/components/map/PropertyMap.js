import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Link from 'next/link';
import { FiExternalLink, FiMapPin } from 'react-icons/fi';

// Fix Leaflet's default icon path issues with Next.js/Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create a custom photo icon for each property
const createPhotoIcon = (property) => {
  const imageUrl = property.media?.[0]?.url || property.images?.[0]?.url || '';
  
  // A clean, simple house SVG icon to use as a fallback
  const houseSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 text-slate-400">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
      <polyline points="9 22 9 12 15 12 15 22"></polyline>
    </svg>
  `;

  return new L.divIcon({
    className: 'bg-transparent border-none',
    html: `
      <div class="relative w-12 h-12">
        <div class="absolute inset-0 bg-white rounded-lg shadow-lg border-2 border-white overflow-hidden transition-transform duration-200 hover:scale-110 hover:border-brand-500 hover:z-50 cursor-pointer flex items-center justify-center bg-slate-50">
          <!-- The fallback icon or the actual image -->
          ${imageUrl 
            ? `<img src="${imageUrl}" class="absolute inset-0 w-full h-full object-cover z-10 bg-white" alt="Property marker" onerror="this.style.display='none'" />` 
            : `<div class="absolute inset-0 flex items-center justify-center">${houseSvg}</div>`
          }
        </div>
        <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white drop-shadow-md"></div>
      </div>
    `,
    iconSize: [48, 56],
    iconAnchor: [24, 56],
    popupAnchor: [0, -56],
  });
};

// Component to dynamically fit bounds of all markers
function MapBounds({ properties }) {
  const map = useMap();
  useEffect(() => {
    if (properties && properties.length > 0) {
      const bounds = L.latLngBounds();
      let hasValidCoords = false;
      properties.forEach(p => {
        if (p.location?.coordinates && p.location.coordinates.length === 2) {
          // MongoDB coordinates are [longitude, latitude], Leaflet needs [latitude, longitude]
          bounds.extend([p.location.coordinates[1], p.location.coordinates[0]]);
          hasValidCoords = true;
        }
      });
      if (hasValidCoords && bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      }
    }
  }, [properties, map]);
  return null;
}

// Component to handle map clicks for drawing polygons
function MapClickHandler({ points, setPoints, isDrawing, onChange }) {
  useMapEvents({
    click(e) {
      if (!isDrawing) return;
      const newPoints = [...points, [e.latlng.lat, e.latlng.lng]];
      setPoints(newPoints);
      if (onChange) onChange(newPoints);
    },
  });
  return null;
}

export default function PropertyMap({ properties = [], isDrawingMode, onPolygonChange, polygonPoints = [] }) {
  // Default to Hyderabad
  const center = [17.3616, 78.4744];
  
  const [points, setPoints] = useState(polygonPoints);

  // Sync prop changes
  useEffect(() => {
    setPoints(polygonPoints || []);
  }, [JSON.stringify(polygonPoints)]);
  
  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={center} 
        zoom={12} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        
        <MapClickHandler 
          points={points} 
          setPoints={setPoints} 
          isDrawing={isDrawingMode} 
          onChange={onPolygonChange} 
        />

        {points.length > 0 && (
          <>
            {points.map((p, i) => (
              <Marker key={`pt-${i}`} position={p} opacity={isDrawingMode ? 1 : 0.5} />
            ))}
            {points.length >= 3 && (
              <Polygon positions={points} color="#0E9B00" fillColor="#0E9B00" fillOpacity={0.2} />
            )}
          </>
        )}
        
        {(Array.isArray(properties) ? properties : []).map(property => {
          if (!property.location?.coordinates || property.location.coordinates.length < 2) return null;
          
          return (
            <Marker 
              key={property._id} 
              position={[property.location.coordinates[1], property.location.coordinates[0]]}
              icon={createPhotoIcon(property)}
            >
              <Popup className="property-popup">
                <div className="w-48 overflow-hidden rounded-xl bg-white shadow-lg">
                  {(property.media?.[0] || property.images?.[0]) && (
                    <div className="h-24 w-full bg-slate-200 relative">
                      <img src={property.media?.[0]?.url || property.images?.[0]?.url} alt={property.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-3">
                    <h4 className="font-bold text-sm text-slate-900 truncate mb-1">{property.title}</h4>
                    <p className="text-xs text-slate-500 mb-2 truncate flex items-center gap-1">
                      <FiMapPin size={10} /> {property.locality || property.city || 'Unknown Location'}
                    </p>
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100">
                      <div className="font-bold text-[#0E9B00]">
                        ${(property.price || 0).toLocaleString()}
                      </div>
                      <Link href={`/properties/${property._id}`} className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                        View <FiExternalLink size={10} />
                      </Link>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
        
        <MapBounds properties={properties} />
      </MapContainer>
      
      {/* Add custom styles for the popup */}
      <style jsx global>{`
        .leaflet-popup-content-wrapper {
          padding: 0;
          overflow: hidden;
          border-radius: 12px;
          border: none;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
        }
        .leaflet-popup-content {
          margin: 0;
          width: 100% !important;
        }
        .leaflet-container {
          font-family: inherit;
        }
        /* Optional: enhance the grayscale effect even further if needed */
        /* .leaflet-tile-pane { filter: contrast(1.05) brightness(1.05); } */
      `}</style>
    </div>
  );
}
