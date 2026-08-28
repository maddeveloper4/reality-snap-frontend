import { useState, useEffect, useRef } from 'react';
import Map, { Marker, Popup } from 'react-map-gl/maplibre';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { FiTrendingUp, FiList } from 'react-icons/fi';

// Fix Next.js Web Worker issue by loading from CDN
if (typeof window !== 'undefined') {
  maplibregl.setWorkerUrl("/maplibre-worker.js");
}

const getHeatColor = (heatLevel) => {
  if (heatLevel === 'high') return '#ef4444'; // red-500
  if (heatLevel === 'medium') return '#f97316'; // orange-500
  return '#eab308'; // yellow-500
};

export default function HotspotsMap({ hotspots = [] }) {
  const mapRef = useRef();
  
  const [viewState, setViewState] = useState({
    longitude: 78.4772,
    latitude: 17.4065,
    zoom: 11,
    pitch: 0,
    bearing: 0
  });

  const [popupInfo, setPopupInfo] = useState(null);

  // Format price helper
  const formatPrice = (value) => {
    if (!value) return '₹0';
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
    return `₹${value.toLocaleString()}`;
  };

  // Fit bounds to hotspots
  useEffect(() => {
    if (hotspots && hotspots.length > 0 && mapRef.current) {
      let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
      let hasValidCoords = false;

      hotspots.forEach(spot => {
        if (spot.centroid && spot.centroid.length === 2) {
          const lng = spot.centroid[0];
          const lat = spot.centroid[1];
          minLng = Math.min(minLng, lng);
          minLat = Math.min(minLat, lat);
          maxLng = Math.max(maxLng, lng);
          maxLat = Math.max(maxLat, lat);
          hasValidCoords = true;
        }
      });

      if (hasValidCoords && mapRef.current) {
        mapRef.current.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat]
          ],
          { padding: 50, duration: 1000 }
        );
      }
    }
  }, [hotspots]);

  return (
    <div className="w-full h-full relative z-0 overflow-hidden bg-slate-900">
      <Map
        ref={mapRef}
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        mapStyle="https://tiles.openfreemap.org/styles/liberty"
        interactiveLayerIds={[]}
      >
        {hotspots.map((spot, i) => {
          if (!spot.centroid || spot.centroid.length < 2) return null;
          const color = getHeatColor(spot.heatLevel);
          const radius = Math.max(15, (spot.demandIntensityScore / 100) * 40);
          
          return (
            <Marker
              key={i}
              longitude={spot.centroid[0]}
              latitude={spot.centroid[1]}
              anchor="center"
              onClick={e => {
                e.originalEvent.stopPropagation();
                setPopupInfo(spot);
              }}
            >
              <div 
                className="rounded-full cursor-pointer transition-transform hover:scale-110"
                style={{
                  width: `${radius * 2}px`,
                  height: `${radius * 2}px`,
                  backgroundColor: color,
                  opacity: 0.5,
                  border: `2px solid ${color}`
                }}
              />
            </Marker>
          );
        })}

        {popupInfo && (
          <Popup
            longitude={popupInfo.centroid[0]}
            latitude={popupInfo.centroid[1]}
            anchor="bottom"
            onClose={() => setPopupInfo(null)}
            closeButton={false}
            className="hotspot-popup rounded-2xl overflow-hidden"
          >
            <div className="p-1 min-w-[200px]">
              <h3 className="font-bold text-base text-slate-900 mb-1">{popupInfo.locality}</h3>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full text-white" style={{ backgroundColor: getHeatColor(popupInfo.heatLevel) }}>
                  {popupInfo.heatLevel} Heat
                </span>
                <span className="text-xs font-semibold text-slate-500">Score: {popupInfo.demandIntensityScore}</span>
              </div>
              
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="flex items-center gap-1"><FiList size={12}/> Listings:</span>
                  <span className="font-bold text-slate-900">{popupInfo.totalListings}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="flex items-center gap-1"><FiTrendingUp size={12}/> Avg Price:</span>
                  <span className="font-bold text-slate-900">{formatPrice(popupInfo.avgPrice)}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Avg Price/SqFt:</span>
                  <span className="font-bold text-brand-600">₹{popupInfo.avgPriceSqFt.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
}
