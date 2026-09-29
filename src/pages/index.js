import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { analyticsAPI, builderAPI, propertyAPI, contentAPI, magazineAPI, aiAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

import HeroSection from '@/components/home/HeroSection';
import AdvertisementBlock from '@/components/ad/AdvertisementBlock';
import MapPreviewSection from '@/components/home/MapPreviewSection';
import RecommendedForYouSection from '@/components/home/RecommendedForYouSection';
import NewDevelopmentsSection from '@/components/home/NewDevelopmentsSection';
import PropertyTypesSection from '@/components/home/PropertyTypesSection';
import PopularLocalitiesSection from '@/components/home/PopularLocalitiesSection';
import PopularBuildersSection from '@/components/home/PopularBuildersSection';
import ExplorePlatformSection from '@/components/home/ExplorePlatformSection';
import WhyChooseUsSection from '@/components/home/WhyChooseUsSection';
import MagazineSection from '@/components/home/MagazineSection';
import MobileAppCTASection from '@/components/home/MobileAppCTASection';

import FinalCTASection from '@/components/home/FinalCTASection';

export default function LandingPage() {
  const { user } = useAuth();
  const [builders, setBuilders] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [mapProperties, setMapProperties] = useState([]);
  const [newProperties, setNewProperties] = useState([]);
  const [articles, setArticles] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  
  useEffect(() => {
    // Fetch Top Builders
    builderAPI.getAll({ limit: 3, sort: '-rating' }).then(res => {
      setBuilders(res.data?.data || []);
    }).catch(() => {});
    
    // Fetch Hot Locations (Hyderabad specific)
    analyticsAPI.getHotspots({ city: 'Hyderabad', limit: 3 }).then(res => {
      setHotspots(res.data?.data?.hotspots || []);
    }).catch(() => {});
    
    // Fetch Magazine Editions
    if (magazineAPI) {
      magazineAPI.getAll({ limit: 3, status: 'published' }).then(res => {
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

    if (user) {
      aiAPI.getRecommendations().then(res => {
        setRecommendations(res.data?.data || []);
      }).catch(() => {
        // Mock fallback if endpoint is returning 404 or not fully wired up for this user
        if (propertyAPI.getAll) {
          propertyAPI.getAll({ limit: 3, sort: 'views' }).then(res => {
            setRecommendations(res.data?.data || []);
          });
        }
      });
    }
  }, [user]);

  return (
    <div className="bg-[var(--background)] min-h-screen">
      <Head>
        <title>Realto - Find Your Dream Property</title>
      </Head>
      
      <HeroSection />
      <AdvertisementBlock placement="hero_banner" className="max-w-7xl mx-auto my-8 px-4 md:px-8" />
      {recommendations.length > 0 && <RecommendedForYouSection recommendations={recommendations} />}
      <MapPreviewSection properties={mapProperties} />
      <NewDevelopmentsSection properties={newProperties} />
      <PropertyTypesSection />
      <PopularLocalitiesSection hotspots={hotspots} />
      <PopularBuildersSection builders={builders} />
      <ExplorePlatformSection />
      <WhyChooseUsSection />
      <MagazineSection articles={articles} />
      <MobileAppCTASection />
      <FinalCTASection />
      
    </div>
  );
}
