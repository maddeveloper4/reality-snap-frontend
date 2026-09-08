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
          { padding: 80, duration: 1500, maxZoom: 17, pitch: 0, bearing: 0 }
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
        {/* <div className="absolute bottom-8 left-4 z-50 flex flex-col gap-2">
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
        </div> */}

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
        {/* Draw Polygons from parcelPolygon */}
        {(Array.isArray(properties) ? properties : []).map((property, idx) => {
          if (!property.parcelPolygon || !property.parcelPolygon.coordinates) return null;
          
          const geojson = {
            type: 'Feature',
            geometry: property.parcelPolygon,
            properties: { id: property._id }
          };

          return (
            <Source key={`source-poly-${property._id || idx}`} id={`polygon-${property._id || idx}`} type="geojson" data={geojson}>
              <Layer
                id={`polygon-fill-${property._id || idx}`}
                type="fill"
                paint={{
                  'fill-color': '#0E9B00',
                  'fill-opacity': 0.15
                }}
              />
              <Layer
                id={`polygon-outline-${property._id || idx}`}
                type="line"
                paint={{
                  'line-color': '#0E9B00',
                  'line-width': 2,
                  'line-dasharray': [2, 2]
                }}
              />
            </Source>
          );
        })}

        {/* Draw Markers */}
        {(Array.isArray(properties) ? properties : []).map(property => {
          if (!property.location?.coordinates || property.location.coordinates.length < 2) return null;
          const [lng, lat] = property.location.coordinates;
          const price = property.price || 0;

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
              <div className="relative group cursor-pointer transition-transform duration-200 hover:scale-110 hover:z-[60]">
                <div className="bg-[#9A0000] text-white px-2 py-1 rounded-full text-[10px] font-bold shadow-md flex items-center gap-1 border border-white whitespace-nowrap">
                  <FiHome size={10} />
                  {price >= 10000000 ? `${(price / 10000000).toFixed(1)} Cr` : price >= 100000 ? `${(price / 100000).toFixed(1)} L` : price >= 1000 ? `${(price / 1000).toFixed(0)} K` : price}
                </div>
                {/* Pointer triangle */}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-[#9A0000]"></div>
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
            <div className="w-64 overflow-hidden rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800 p-0">
              <Link href={`/properties/${popupInfo.slug || popupInfo._id}`} className="block">
                {(popupInfo.media?.[0] || popupInfo.images?.[0]) && (
                  <div className="h-36 w-full bg-slate-200 dark:bg-slate-700 relative">
                    <img src={popupInfo.media?.[0]?.url || popupInfo.images?.[0]?.url} alt={popupInfo.title} className="w-full h-full object-cover" />
                  </div>
                )}
                
                <div className="p-3">
                  <h4 className="font-bold text-sm text-[#1D293D] dark:text-white truncate mb-1">{popupInfo.title || popupInfo.locality}</h4>
                  
                  {popupInfo.description && (
                    <p className="text-[11px] text-[#626A78] dark:text-slate-400 line-clamp-2 mb-3">
                      {popupInfo.description.substring(0, 80)}...
                    </p>
                  )}
                  
                  <div className="mb-3">
                    <span className="text-[10px] text-[#626A78] dark:text-slate-400 font-bold block mb-0.5">Price</span>
                    <div className="font-bold text-[#1D293D] dark:text-white text-base leading-none">
                      {popupInfo.price >= 10000000 ? `₹${(popupInfo.price/10000000).toFixed(2)} Cr` : popupInfo.price >= 100000 ? `₹${(popupInfo.price/100000).toFixed(2)} L` : `₹${popupInfo.price}`}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800/50">
                    {(popupInfo.features?.bedrooms || popupInfo.bedrooms) && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#ECFCE6] dark:bg-slate-800 text-[9px] font-bold text-[#1D293D] dark:text-slate-300">
                        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M2 4v16"></path><path d="M2 8h18a2 2 0 0 1 2 2v10"></path><path d="M2 17h20"></path><path d="M6 8v9"></path></svg>
                        {(popupInfo.features?.bedrooms || popupInfo.bedrooms)}-Bedroom
                      </span>
                    )}
                    {(popupInfo.features?.bathrooms || popupInfo.bathrooms) && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#ECFCE6] dark:bg-slate-800 text-[9px] font-bold text-[#1D293D] dark:text-slate-300">
                        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"></path><line x1="10" y1="5" x2="8" y2="7"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="7" y1="19" x2="7" y2="21"></line><line x1="17" y1="19" x2="17" y2="21"></line></svg>
                        {(popupInfo.features?.bathrooms || popupInfo.bathrooms)}-Bathroom
                      </span>
                    )}
                    {(popupInfo.propertyType || popupInfo.type) && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#ECFCE6] dark:bg-slate-800 text-[9px] font-bold text-[#1D293D] dark:text-slate-300 capitalize">
                        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path></svg>
                        {(popupInfo.propertyType || popupInfo.type || '').replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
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
