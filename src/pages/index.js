import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { analyticsAPI, builderAPI, propertyAPI, contentAPI } from '@/services/api';

import HeroSection from '@/components/home/HeroSection';
import MapPreviewSection from '@/components/home/MapPreviewSection';
import NewDevelopmentsSection from '@/components/home/NewDevelopmentsSection';
import PropertyTypesSection from '@/components/home/PropertyTypesSection';
import PopularLocalitiesSection from '@/components/home/PopularLocalitiesSection';
import PopularBuildersSection from '@/components/home/PopularBuildersSection';
import ExplorePlatformSection from '@/components/home/ExplorePlatformSection';
import WhyChooseUsSection from '@/components/home/WhyChooseUsSection';
import MagazineSection from '@/components/home/MagazineSection';
import MobileAppCTASection from '@/components/home/MobileAppCTASection';

export default function LandingPage() {
  const [builders, setBuilders] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [mapProperties, setMapProperties] = useState([]);
  const [newProperties, setNewProperties] = useState([]);
  const [articles, setArticles] = useState([]);
  
  useEffect(() => {
    // Fetch Top Builders
    builderAPI.getAll({ limit: 3, sort: '-rating' }).then(res => {
      setBuilders(res.data?.data || []);
    }).catch(() => {});
    
    // Fetch Hot Locations (Hyderabad specific)
    analyticsAPI.getHotspots({ city: 'Hyderabad', limit: 3 }).then(res => {
      setHotspots(res.data?.data?.hotspots || []);
    }).catch(() => {});
    
    // Fetch Articles
    if (contentAPI) {
      contentAPI.getArticles({ limit: 3, status: 'published' }).then(res => {
        setArticles(res.data?.data || []);
      }).catch(() => {});
    }
    
    // Fetch Properties for Map (Random selection or highly rated)
    if (propertyAPI.getAll) {
      propertyAPI.getAll({ limit: 10 }).then(res => {
        setMapProperties(res.data?.data || []);
      }).catch(() => {});
      
      // Fetch Newest Properties
      propertyAPI.getAll({ limit: 6, sort: 'newest' }).then(res => {
        setNewProperties(res.data?.data || []);
      }).catch(() => {});
    }
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Head>
        <title>Reality Snap - Find Your Dream Property</title>
      </Head>
      
      <HeroSection />
      <MapPreviewSection properties={mapProperties} />
      <NewDevelopmentsSection properties={newProperties} />
      <PropertyTypesSection />
      <PopularLocalitiesSection hotspots={hotspots} />
      <PopularBuildersSection builders={builders} />
      <ExplorePlatformSection />
      <WhyChooseUsSection />
      <MagazineSection articles={articles} />
      <MobileAppCTASection />
      
    </div>
  );
}
