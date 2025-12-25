/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,

  // static export
  output: 'export',

  // ⭐ สำคัญมาก ⭐
  basePath: '/game',
  assetPrefix: '/game/',

  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    unoptimized: true, // จำเป็นสำหรับ static export
  },
};

module.exports = nextConfig;
