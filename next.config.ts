import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'ais-dev-kd6pkkdh4tdo2j6mowxfor-640216731944.asia-east1.run.app',
    'ais-pre-kd6pkkdh4tdo2j6mowxfor-640216731944.asia-east1.run.app',
    '*.run.app',
    'localhost',
    '127.0.0.1',
  ],
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['pg', 'firebase-admin'],
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
