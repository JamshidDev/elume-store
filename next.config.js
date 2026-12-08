/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Faqat WebP: AVIF mayda detallarni (mato, charm teksturasi) xiralashtiradi.
    formats: ['image/webp'],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [64, 96, 128, 256, 384, 540],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // /go route katalog JSON'ini runtime'da o'qiydi — serverga birga yuborilsin.
  experimental: {
    outputFileTracingIncludes: { '/go/[id]': ['./content/catalog/**/*.json'] },
  },
  async redirects() {
    return [{ source: '/', destination: '/uz', permanent: true }]
  },
}

module.exports = nextConfig
