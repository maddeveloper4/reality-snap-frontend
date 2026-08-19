import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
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

// Create a custom icon
const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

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
      if (hasValidCoords) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      }
    }
  }, [properties, map]);
  return null;
}

export default function PropertyMap({ properties }) {
  // Default to a generic center if no properties
  const center = [20.5937, 78.9629]; // India center
  
  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={center} 
        zoom={5} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {properties.map(property => {
          if (!property.location?.coordinates || property.location.coordinates.length < 2) return null;
          
          return (
            <Marker 
              key={property._id} 
              position={[property.location.coordinates[1], property.location.coordinates[0]]}
              icon={customIcon}
            >
              <Popup className="property-popup">
                <div className="w-48 overflow-hidden rounded-xl">
                  {property.images && property.images[0] && (
                    <div className="h-24 w-full bg-slate-200 relative">
                      <img src={property.images[0].url} alt={property.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-3">
                    <h4 className="font-bold text-sm truncate mb-1">{property.title}</h4>
                    <p className="text-xs text-slate-500 mb-2 truncate flex items-center gap-1">
                      <FiMapPin size={10} /> {property.locality || property.city || 'Unknown Location'}
                    </p>
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100">
                      <div className="font-bold text-brand-600">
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
        }
        .leaflet-popup-content {
          margin: 0;
          width: 100% !important;
        }
        .leaflet-container {
          font-family: inherit;
        }
      `}</style>
    </div>
  );
}
