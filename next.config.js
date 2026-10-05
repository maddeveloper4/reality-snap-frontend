/** @type {import('next').NextConfig} */
const nextConfig = {
  // Note: output: "standalone" is removed because AWS Amplify Hosting creates its own SSR bundle.
  // "standalone" duplicates node_modules inside .next/standalone, causing build size to exceed Amplify's 230MB limit.
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'recharts',
      'date-fns',
      '@tanstack/react-query',
      'country-state-city',
      '@tiptap/react',
    ],
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.amazonaws.com' },
      { protocol: 'https', hostname: '*.cloudfront.net' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'via.placeholder.com' },
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
};

module.exports = nextConfig;

