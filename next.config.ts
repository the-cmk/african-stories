import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow large audio file uploads via API routes (50 MB)
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
    },
  },
};

export default nextConfig;
