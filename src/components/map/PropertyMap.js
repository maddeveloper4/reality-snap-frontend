'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FiMapPin } from 'react-icons/fi';
import { formatPrice } from '@/utils/cn';

// Centre of Hyderabad — the default viewport for the homepage map teaser.
const HYDERABAD_CENTER = { lat: 17.4065, lng: 78.4772 };
// Tiles come from OpenStreetMap, which needs no API key — the previous Google
// implementation showed a static fallback on every load because the project has
// no valid key. Set NEXT_PUBLIC_MAP_TILE_URL to point at a paid tile provider
// if OSM's usage policy becomes a constraint at real traffic.
const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const containerStyle = { width: '100%', height: '100%' };

const priceLabel = (p) => `${formatPrice(p.price)}${p.listingType === 'rent' ? '/mo' : ''}`;
const detailHref = (p) => (p.demo ? '/properties' : `/properties/${p.slug || p._id}`);

// Shown when there's no Maps key or the script fails to load — keeps the section
// attractive (faux map + price pins) and points the user at how to enable it.
function StaticMapFallback({ points = [] }) {
  const spots = [
    { top: '24%', left: '22%' }, { top: '38%', left: '58%' }, { top: '60%', left: '32%' },
    { top: '52%', left: '74%' }, { top: '30%', left: '78%' }, { top: '70%', left: '52%' },
  ];
  return (
    <div className="absolute inset-0">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(0deg, rgba(14,168,0,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(14,168,0,0.06) 1px, transparent 1px), linear-gradient(135deg, #ecfce6 0%, #ffffff 55%, #e6f7ff 100%)',
          backgroundSize: '38px 38px, 38px 38px, 100% 100%',
        }}
      />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(115deg, transparent 47%, rgba(168,175,186,0.45) 47%, rgba(168,175,186,0.45) 49%, transparent 49%), linear-gradient(60deg, transparent 60%, rgba(168,175,186,0.4) 60%, rgba(168,175,186,0.4) 61.5%, transparent 61.5%)',
        }}
      />
      {points.slice(0, spots.length).map((p, i) => (
        <span
          key={p._id}
          className="absolute -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-full bg-brand-500 text-white text-xs font-semibold shadow-md ring-2 ring-white dark:ring-ink-900"
          style={{ top: spots[i].top, left: spots[i].left }}
        >
          {priceLabel(p)}
        </span>
      ))}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl bg-white/90 dark:bg-ink-900/90 backdrop-blur px-4 py-3 border border-[var(--border)]">
        <span className="flex items-center gap-2 text-sm font-medium text-ink-700 dark:text-white">
          <FiMapPin className="text-brand-500" size={16} /> Hyderabad, Telangana
        </span>
        <span className="hidden sm:block text-xs text-ink-400">Map preview</span>
      </div>
    </div>
  );
}

/// Price-pin marker. Leaflet needs real DOM for icons, so the pill is built as
/// a divIcon rather than a React node — keeping the same look as before.
function priceIcon(label, active) {
  return L.divIcon({
    className: '',
    html:
      `<span style="white-space:nowrap;padding:4px 10px;border-radius:999px;` +
      `font-size:12px;font-weight:700;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3);` +
      `border:2px solid #fff;background:${active ? '#0a1f46' : '#0e9a00'}">${label}</span>`,
    iconSize: null,
    iconAnchor: [0, 0],
  });
}

function MapUpdater() {
  const map = useMap();
  useEffect(() => {
    // Leaflet often fails to calculate its size properly when rendered
    // inside a modal or a container that animates its dimensions.
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

function LiveMap({ points, center, zoom, interactive }) {
  const [activeId, setActiveId] = useState(null);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      scrollWheelZoom={interactive}
      dragging={interactive}
      style={containerStyle}
    >
      <MapUpdater />
      <TileLayer
        url={TILE_URL}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />

      {points.map((p) => (
        <Marker
          key={p._id}
          position={[p.coords.lat, p.coords.lng]}
          icon={priceIcon(priceLabel(p), activeId === p._id)}
          eventHandlers={{ click: () => setActiveId(p._id) }}
        >
          <Popup>
            <div className="w-52 font-sans">
              {p.images?.[0]?.url && (
                <img src={p.images[0].url} alt="" className="w-full h-24 object-cover rounded-md" />
              )}
              <p className="mt-2 text-sm font-bold text-gray-900">{priceLabel(p)}</p>
              <p className="text-xs text-gray-700 line-clamp-1">{p.title}</p>
              <p className="text-[11px] text-gray-500">
                {p.address?.locality}, {p.address?.city || 'Hyderabad'}
              </p>
              <Link href={detailHref(p)} className="mt-1 inline-block text-xs font-semibold text-brand-600">
                View details &rarr;
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

/**
 * Interactive map of Hyderabad listings with price-pin markers, on
 * OpenStreetMap tiles (no API key required).
 * Designed to fill a positioned (relative) parent that sets the height.
 * Import client-side only (next/dynamic, ssr:false) since Maps needs `window`.
 */
export default function PropertyMap({ properties = [], center = HYDERABAD_CENTER, zoom = 11, interactive = false }) {
  const points = properties.filter((p) => p.coords && typeof p.coords.lat === 'number');
  // Nothing to plot → keep the illustrative preview rather than an empty map.
  if (points.length === 0) return <StaticMapFallback points={points} />;
  return <LiveMap points={points} center={center} zoom={zoom} interactive={interactive} />;
}
