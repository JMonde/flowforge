/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    instrumentationHook: true,
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',
    NEXT_PUBLIC_ENABLE_MOCKS: process.env.NEXT_PUBLIC_ENABLE_MOCKS || 'true',
    NEXT_PUBLIC_MOCK_DELAY_MS: process.env.NEXT_PUBLIC_MOCK_DELAY_MS || '500',
  },
}

module.exports = nextConfig
