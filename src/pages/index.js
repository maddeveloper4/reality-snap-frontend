import React from 'react';
import Head from 'next/head';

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
  return (
    <div className="bg-white min-h-screen">
      <Head>
        <title>Reality Snap - Find Your Dream Property</title>
      </Head>
      
      <HeroSection />
      <MapPreviewSection />
      <NewDevelopmentsSection />
      <PropertyTypesSection />
      <PopularLocalitiesSection />
      <PopularBuildersSection />
      <ExplorePlatformSection />
      <WhyChooseUsSection />
      <MagazineSection />
      <MobileAppCTASection />
      
    </div>
  );
}
