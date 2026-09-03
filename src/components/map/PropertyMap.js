import { useState, useEffect, useRef } from 'react';
import Map, { Marker, Popup, NavigationControl, Source, Layer } from 'react-map-gl/maplibre';
import * as maplibregl from 'maplibre-gl';
import { toast } from 'react-hot-toast';

// Fix Next.js Web Worker issue by loading from CDN
if (typeof window !== 'undefined') {
  maplibregl.setWorkerUrl("/maplibre-worker.js");
}

import Link from 'next/link';
import { FiExternalLink, FiMapPin, FiSettings, FiHome, FiMap, FiNavigation } from 'react-icons/fi';
import { formatPrice } from '@/utils/cn';

export default function PropertyMap({ properties = [], center, zoom, isDrawingMode, onPolygonChange, polygonPoints = [], searchQuery = '', userLocation, setUserLocation }) {
  const [viewState, setViewState] = useState({
    longitude: center?.lng || 78.4744, // Default to Hyderabad
    latitude: center?.lat || 17.3616,
    zoom: zoom || 14,
    pitch: 0, // Top-down view
    bearing: 0
  });

  const mapRef = useRef();
  const [popupInfo, setPopupInfo] = useState(null);
  const [points, setPoints] = useState(polygonPoints || []);
  const [internalUserLocation, setInternalUserLocation] = useState(null);

  // Map Style State
  const [mapMode, setMapMode] = useState('minimal'); // 'default', 'minimal', 'satellite'

  const mapStyles = {
    default: "https://tiles.openfreemap.org/styles/liberty",
    minimal: "https://tiles.openfreemap.org/styles/positron",
    satellite: {
      version: 8,
      sources: {
        'satellite': {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256
        }
      },
      layers: [
        {
          id: 'satellite-layer',
          type: 'raster',
          source: 'satellite',
          minzoom: 0,
          maxzoom: 22
        }
      ]
    }
  };

  useEffect(() => {
    setPoints(polygonPoints || []);
  }, [JSON.stringify(polygonPoints)]);

  // Fit bounds when properties change
  useEffect(() => {
    if (properties && properties.length > 0 && mapRef.current) {
      // If there is exactly one property, just center on it
      if (properties.length === 1 && properties[0].location?.coordinates?.length === 2) {
        const [lng, lat] = properties[0].location.coordinates;
        mapRef.current.flyTo({
          center: [lng, lat],
          zoom: zoom || 15,
          pitch: 0,
          bearing: 0,
          duration: 1000
        });
        return;
      }

      let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
      let hasValidCoords = false;
      properties.forEach(p => {
        if (p.location?.coordinates && p.location.coordinates.length === 2) {
          const [lng, lat] = p.location.coordinates;
          minLng = Math.min(minLng, lng);
          minLat = Math.min(minLat, lat);
          maxLng = Math.max(maxLng, lng);
          maxLat = Math.max(maxLat, lat);
          hasValidCoords = true;
        }
      });

      if (hasValidCoords && minLng !== Infinity) {
        mapRef.current.fitBounds(
          [[minLng, minLat], [maxLng, maxLat]],
          { padding: 50, duration: 1000, maxZoom: 15, pitch: 0, bearing: 0 }
        );
      }
    }
  }, [properties, zoom]);

  // Fallback to geocoding the search query if no properties found
  useEffect(() => {
    if (searchQuery && properties.length === 0 && mapRef.current) {
      const fetchGeocode = async () => {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
          const data = await res.json();
          if (data && data.length > 0) {
            const { lat, lon } = data[0];
            mapRef.current.flyTo({
              center: [parseFloat(lon), parseFloat(lat)],
              zoom: 12,
              duration: 1500
            });
          }
        } catch (e) {
          console.error('Geocoding failed', e);
        }
      };
      // Debounce slightly to wait for fitBounds to not race
      const timer = setTimeout(fetchGeocode, 500);
      return () => clearTimeout(timer);
    }
  }, [searchQuery, properties.length]);

  const handleMapClick = (e) => {
    if (!isDrawingMode) return;
    const newPoints = [...points, [e.lngLat.lng, e.lngLat.lat]];
    setPoints(newPoints);
    if (onPolygonChange) onPolygonChange(newPoints);
  };

  const polygonData = points.length >= 3 ? {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[...points, points[0]]] // Close the polygon
    }
  } : null;

  return (
    <div className="w-full h-full relative z-0">
      <Map
        ref={mapRef}
        mapLib={maplibregl}
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        mapStyle={mapStyles[mapMode]}
        onClick={handleMapClick}
      >
        <NavigationControl position="bottom-right" />

        {/* Map Style & Locate Me Toggle */}
        <div className="absolute bottom-8 left-4 z-50 flex flex-col gap-2">
          <button 
            type="button"
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              
              if (!navigator.geolocation) {
                toast.error("Geolocation is not supported by this browser.");
                return;
              }

              try {
                const permission = await navigator.permissions.query({ name: 'geolocation' });
                if (permission.state === 'denied') {
                  toast.error("Location access is denied. Please enable it in your browser's site settings to use this feature.");
                  return;
                }
              } catch (err) {
                console.warn("Permissions API not supported or error", err);
              }

              navigator.geolocation.getCurrentPosition(
                (position) => {
                  const { longitude, latitude } = position.coords;
                  if (setUserLocation) setUserLocation([longitude, latitude]);
                  setInternalUserLocation([longitude, latitude]);
                  mapRef.current?.flyTo({
                    center: [longitude, latitude],
                    zoom: 14,
                    duration: 2000
                  });
                },
                (error) => {
                  console.warn("Native geolocation failed:", error);
                  if (error.code === error.PERMISSION_DENIED) {
                    toast.error("Location access was denied or blocked by the browser/OS. Please check your browser settings.");
                  } else if (error.code === error.POSITION_UNAVAILABLE) {
                    toast.error("Location information is unavailable right now.");
                  } else {
                    toast.error("Could not get your location due to an error. Please try again.");
                  }
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
              );
            }}
            className="bg-white dark:bg-slate-900 px-3 py-2 rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.1)] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2 font-medium text-sm transition-colors w-fit"
            title="Find my location"
          >
            <FiNavigation size={16} /> Locate Me
          </button>
          
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (mapMode === 'default') setMapMode('minimal');
              else if (mapMode === 'minimal') setMapMode('satellite');
              else setMapMode('default');
            }}
            className="bg-white dark:bg-slate-900 px-3 py-2 rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.1)] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2 font-medium text-sm transition-colors w-fit"
          >
            <FiMap size={16} /> 
            {mapMode === 'default' ? 'Minimal View' : mapMode === 'minimal' ? 'Satellite View' : 'Default Map'}
          </button>
        </div>

        {/* Draw Polygon Layer */}
        {polygonData && (
          <Source type="geojson" data={polygonData}>
            <Layer
              type="fill"
              paint={{
                'fill-color': '#0E9B00',
                'fill-opacity': 0.2,
              }}
            />
            <Layer
              type="line"
              paint={{
                'line-color': '#0E9B00',
                'line-width': 2,
              }}
            />
          </Source>
        )}

        {/* Draw User Location Marker */}
        {(userLocation || internalUserLocation) && (
          <Marker
            longitude={(userLocation || internalUserLocation)[0]}
            latitude={(userLocation || internalUserLocation)[1]}
            anchor="center"
          >
            <div className="w-5 h-5 bg-blue-500 border-2 border-white rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)] animate-[pulse_2s_ease-in-out_infinite]"></div>
          </Marker>
        )}

        {/* Draw Markers */}
        {(Array.isArray(properties) ? properties : []).map(property => {
          if (!property.location?.coordinates || property.location.coordinates.length < 2) return null;
          const [lng, lat] = property.location.coordinates;
          const imageUrl = property.media?.[0]?.url || property.images?.[0]?.url;

          return (
            <Marker
              key={property._id}
              longitude={lng}
              latitude={lat}
              anchor="bottom"
              onClick={e => {
                e.originalEvent.stopPropagation();
                setPopupInfo(property);
                mapRef.current?.flyTo({
                  center: [lng, lat],
                  zoom: 16,
                  pitch: 0,
                  bearing: 0,
                  duration: 1500,
                  essential: true
                });
              }}
            >
              <div className="relative w-12 h-12 cursor-pointer transition-transform duration-200 hover:scale-110 hover:z-50">
                <div className="absolute inset-0 bg-white dark:bg-slate-900 rounded-lg shadow-lg border-2 border-white overflow-hidden flex items-center justify-center bg-slate-50 dark:bg-slate-800/50">
                  {imageUrl ? (
                    <img src={imageUrl} className="w-full h-full object-cover z-10 bg-white dark:bg-slate-900" alt="Property marker" />
                  ) : (
                    <FiHome className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white drop-shadow-md"></div>
              </div>
            </Marker>
          );
        })}

        {popupInfo && (
          <Popup
            anchor="bottom"
            longitude={popupInfo.location.coordinates[0]}
            latitude={popupInfo.location.coordinates[1]}
            offset={[0, -56]}
            onClose={() => setPopupInfo(null)}
            closeButton={true}
            closeOnClick={true}
            className="property-popup"
          >
            <div className="w-64 overflow-hidden rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800">
              {(popupInfo.media?.[0] || popupInfo.images?.[0]) && (
                <Link href={`/properties/${popupInfo.slug || popupInfo._id}`} className="block h-36 w-full bg-slate-200 dark:bg-slate-700 relative">
                  <img src={popupInfo.media?.[0]?.url || popupInfo.images?.[0]?.url} alt={popupInfo.title} className="w-full h-full object-cover" />
                </Link>
              )}
              <div className="p-3">
                <Link href={`/properties/${popupInfo.slug || popupInfo._id}`}>
                  <h4 className="font-bold text-sm text-[#1D293D] dark:text-white truncate mb-1 hover:text-[#0E9B00] transition-colors">{popupInfo.title || popupInfo.locality}</h4>
                </Link>
                
                <div className="flex flex-wrap gap-1 mb-3 mt-2">
                  {(popupInfo.features?.bedrooms || popupInfo.bedrooms) && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-50 text-[#626A78]">
                      {(popupInfo.features?.bedrooms || popupInfo.bedrooms)} Beds
                    </span>
                  )}
                  {(popupInfo.features?.bathrooms || popupInfo.bathrooms) && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-50 text-[#626A78]">
                      {(popupInfo.features?.bathrooms || popupInfo.bathrooms)} Baths
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/50">
                  <div className="font-bold text-[#1D293D] dark:text-white text-sm">
                    {formatPrice(popupInfo.price)}
                  </div>
                  <Link href={`/properties/${popupInfo.slug || popupInfo._id}`} className="px-3 py-1.5 bg-[#0E9B00] text-white rounded text-[11px] font-bold hover:bg-[#0F7715] transition-colors">
                    View Property
                  </Link>
                </div>
              </div>
            </div>
          </Popup>
        )}

        {/* User Location Marker */}
        {userLocation && (
          <Marker longitude={userLocation[0]} latitude={userLocation[1]} anchor="center">
            <div className="relative flex items-center justify-center w-8 h-8 pointer-events-none z-50">
              <div className="absolute w-full h-full bg-blue-500 rounded-full opacity-30 animate-ping"></div>
              <div className="relative w-4 h-4 bg-blue-600 border-2 border-white rounded-full shadow-md z-10"></div>
            </div>
          </Marker>
        )}
      </Map>

      <style jsx global>{`
        .property-popup .maplibregl-popup-content {
          padding: 0;
          overflow: hidden;
          border-radius: 12px;
          border: none;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
        }
        .property-popup .maplibregl-popup-close-button {
          right: 4px;
          top: 4px;
          width: 24px;
          height: 24px;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 50%;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #333;
          box-shadow: 0 2px 5px rgba(0,0,0,0.2);
          transition: background 0.2s;
        }
        .property-popup .maplibregl-popup-close-button:hover {
          background: #fff;
        }
        .property-popup:not(.has-close) .maplibregl-popup-tip {
          display: none;
        }
        .maplibregl-ctrl-bottom-right {
          bottom: 20px;
          right: 20px;
        }
      `}</style>
    </div>
  );
}
