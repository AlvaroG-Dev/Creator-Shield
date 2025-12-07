import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,

  // Optimize compilation speed
  experimental: {
    // Use optimized package imports for faster compilation
    optimizePackageImports: [
      '@supabase/ssr',
      '@supabase/supabase-js',
      '@google/generative-ai',
      '@stripe/stripe-js',
    ],
  },

  // Optimize production builds
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  // Image optimization
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
