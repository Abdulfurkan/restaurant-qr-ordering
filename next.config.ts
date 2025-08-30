import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
  eslint: {
    // Disable ESLint during production builds
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Disable TypeScript errors on production builds
    ignoreBuildErrors: true,
  },
  images: {
    domains: [
      'localhost',
      'example.com', // Add your image domains here
    ],
  },
}

export default nextConfig