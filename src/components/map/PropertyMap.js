import React, { useState, useEffect, useRef } from 'react';
import Map, { Marker, Popup, NavigationControl, Source, Layer } from 'react-map-gl/maplibre';
import * as maplibregl from 'maplibre-gl';

// Fix Next.js Web Worker issue by loading from CDN
if (typeof window !== 'undefined') {
  maplibregl.setWorkerUrl("/maplibre-worker.js");
}

import Link from 'next/link';
import { FiExternalLink, FiMapPin } from 'react-icons/fi';

export default function PropertyMap({ properties = [], isDrawingMode, onPolygonChange, polygonPoints = [] }) {
  const [hoveredBuildingId, setHoveredBuildingId] = useState(null);
  const [viewState, setViewState] = useState({
    longitude: 78.4744, // Default to Hyderabad
    latitude: 17.3616,
    zoom: 12,
    pitch: 60, // 3D Isometric view
    bearing: -17.6
  });
  
  const mapRef = useRef();
  const [popupInfo, setPopupInfo] = useState(null);
  const [points, setPoints] = useState(polygonPoints || []);

  useEffect(() => {
    setPoints(polygonPoints || []);
  }, [JSON.stringify(polygonPoints)]);

  // Fit bounds when properties change
  useEffect(() => {
    if (properties && properties.length > 0 && mapRef.current) {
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
          { padding: 50, duration: 1000, maxZoom: 15 }
        );
      }
    }
  }, [properties]);

  const onMouseMove = (e) => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    
    const features = map.queryRenderedFeatures(e.point, { layers: ['building-3d'] });
    if (features.length > 0) {
      map.getCanvas().style.cursor = 'pointer';
      const feature = features[0];
      
      if (feature.id && hoveredBuildingId !== feature.id) {
        if (hoveredBuildingId) {
          map.setFeatureState({ source: 'openmaptiles', sourceLayer: 'building', id: hoveredBuildingId }, { hover: false });
        }
        map.setFeatureState({ source: 'openmaptiles', sourceLayer: 'building', id: feature.id }, { hover: true });
        setHoveredBuildingId(feature.id);
      }
    } else {
      map.getCanvas().style.cursor = '';
      if (hoveredBuildingId) {
        map.setFeatureState({ source: 'openmaptiles', sourceLayer: 'building', id: hoveredBuildingId }, { hover: false });
        setHoveredBuildingId(null);
      }
    }
  };

  const onMapLoad = (e) => {
    const map = e.target;
    try {
      const originalColor = map.getPaintProperty('building-3d', 'fill-extrusion-color');
      map.setPaintProperty('building-3d', 'fill-extrusion-color', [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        '#22c55e',
        originalColor || '#dfdfdf'
      ]);
      map.setPaintProperty('building-3d', 'fill-extrusion-color-transition', { duration: 300 });
    } catch (err) {
      console.warn("Could not setup building hover state", err);
    }
  };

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
        mapStyle="https://tiles.openfreemap.org/styles/liberty"
        onClick={handleMapClick}
        onMouseMove={onMouseMove}
        onLoad={onMapLoad}
        interactiveLayerIds={['building-3d']}
      >
        <NavigationControl position="bottom-right" />
        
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
                  pitch: 65,
                  duration: 1500,
                  essential: true
                });
              }}
            >
              <div className="relative w-12 h-12 cursor-pointer transition-transform duration-200 hover:scale-110 hover:z-50">
                <div className="absolute inset-0 bg-white rounded-lg shadow-lg border-2 border-white overflow-hidden flex items-center justify-center bg-slate-50">
                  {imageUrl ? (
                    <img src={imageUrl} className="w-full h-full object-cover z-10 bg-white" alt="Property marker" />
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-slate-400">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                      <polyline points="9 22 9 12 15 12 15 22"></polyline>
                    </svg>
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
            closeButton={false}
            className="property-popup"
          >
            <div className="w-48 overflow-hidden rounded-xl bg-white shadow-xl">
              {(popupInfo.media?.[0] || popupInfo.images?.[0]) && (
                <div className="h-24 w-full bg-slate-200 relative">
                  <img src={popupInfo.media?.[0]?.url || popupInfo.images?.[0]?.url} alt={popupInfo.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-3">
                <h4 className="font-bold text-sm text-slate-900 truncate mb-1">{popupInfo.title}</h4>
                <p className="text-xs text-slate-500 mb-2 truncate flex items-center gap-1">
                  <FiMapPin size={10} /> {popupInfo.locality || popupInfo.city || 'Unknown Location'}
                </p>
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100">
                  <div className="font-bold text-[#0E9B00]">
                    ${(popupInfo.price || 0).toLocaleString()}
                  </div>
                  <Link href={`/properties/${popupInfo._id}`} className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                    View <FiExternalLink size={10} />
                  </Link>
                </div>
              </div>
            </div>
          </Popup>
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
        .property-popup .maplibregl-popup-tip {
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
