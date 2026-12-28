import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mongoose', 'mongodb-memory-server', 'bcryptjs'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
