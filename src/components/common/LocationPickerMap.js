import React, { useState, useCallback } from 'react';
import Map, { Marker, NavigationControl } from 'react-map-gl/maplibre';
import * as maplibregl from 'maplibre-gl';
import { FiMapPin, FiCrosshair } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

if (typeof window !== 'undefined') {
  maplibregl.setWorkerUrl("/maplibre-worker.js");
}

export default function LocationPickerMap({ coordinates, onLocationChange }) {
  const [viewState, setViewState] = useState({
    longitude: coordinates?.lng || 78.4744, // Default to Hyderabad
    latitude: coordinates?.lat || 17.3616,
    zoom: 13,
  });

  const [marker, setMarker] = useState(
    coordinates?.lng && coordinates?.lat ? { lng: coordinates.lng, lat: coordinates.lat } : null
  );

  const handleMapClick = (evt) => {
    const { lng, lat } = evt.lngLat;
    setMarker({ lng, lat });
    if (onLocationChange) onLocationChange({ lng, lat });
  };

  const handleMarkerDragEnd = (evt) => {
    const { lng, lat } = evt.lngLat;
    setMarker({ lng, lat });
    if (onLocationChange) onLocationChange({ lng, lat });
  };

  const locateMe = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    toast.loading('Locating you...', { id: 'locate' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        toast.success('Location found!', { id: 'locate' });
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setViewState((prev) => ({ ...prev, latitude: lat, longitude: lng, zoom: 15 }));
        setMarker({ lng, lat });
        if (onLocationChange) onLocationChange({ lng, lat });
      },
      (error) => {
        toast.error('Unable to retrieve your location. Please check browser permissions.', { id: 'locate' });
      }
    );
  }, [onLocationChange]);

  return (
    <div className="relative w-full h-[400px] rounded-[16px] overflow-hidden border border-slate-200 dark:border-white/5 shadow-sm">
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        onClick={handleMapClick}
        style={{ width: '100%', height: '100%' }}
        mapStyle="https://tiles.openfreemap.org/styles/liberty"
        interactiveLayerIds={[]}
      >
        <NavigationControl position="bottom-right" />
        
        {marker && (
          <Marker
            longitude={marker.lng}
            latitude={marker.lat}
            draggable
            onDragEnd={handleMarkerDragEnd}
            anchor="bottom"
          >
            <div className="text-red-500 drop-shadow-md cursor-pointer -mt-4">
              <FiMapPin size={36} className="fill-red-500 text-white stroke-white stroke-2" />
            </div>
          </Marker>
        )}
      </Map>

      <button
        type="button"
        onClick={locateMe}
        className="absolute top-4 right-4 bg-white dark:bg-[#112240] hover:bg-slate-50 dark:hover:bg-[#112240]/80 text-slate-700 dark:text-white px-4 py-2.5 rounded-full shadow-md border border-slate-200 dark:border-white/5 transition-all z-10 flex items-center gap-2 font-bold text-sm"
      >
        <FiCrosshair size={18} className="text-[#0E9B00]" />
        <span className="hidden sm:inline">Locate Me</span>
      </button>

      {!marker && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center pointer-events-none">
          <div className="bg-slate-900/90 text-white px-5 py-2.5 rounded-full text-sm font-medium shadow-xl pointer-events-auto backdrop-blur-sm border border-white/10 flex items-center gap-2">
            <FiMapPin size={16} /> Click anywhere on the map to drop a pin
          </div>
        </div>
      )}
    </div>
  );
}
