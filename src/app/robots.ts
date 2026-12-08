import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/i18n'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/go/', '/uz/qidiruv', '/ru/qidiruv'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
