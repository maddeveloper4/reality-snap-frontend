import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { propertyAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-100">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-12 h-12 bg-slate-300 rounded-full mb-4"></div>
        <div className="text-slate-400 font-bold">Loading Map...</div>
      </div>
    </div>
  ),
});

export default function MapExplorerPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch a large chunk of properties for the map view
    propertyAPI.getAll({ limit: 50 })
      .then(res => {
        setProperties(res.data?.data || []);
      })
      .catch(err => {
        console.error("Failed to fetch map properties:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex flex-col w-full h-[calc(100vh-64px)] relative">
      <Head>
        <title>Map Explorer | Reality Snap</title>
      </Head>

      <div className="bg-white p-4 border-b border-slate-200 z-10 shadow-sm relative flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Map Explorer</h1>
          <p className="text-xs text-slate-500">
            {loading ? 'Loading properties...' : `Showing ${properties.length} properties across the region`}
          </p>
        </div>
      </div>
      
      {/* Map Container - Flex 1 allows it to take remaining space */}
      <div className="flex-1 w-full bg-slate-50 relative z-0">
        <PropertyMap properties={properties} />
      </div>
    </div>
  );
}
