import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.WinPay.online'

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/games/'], // Don't index admin, api, or internal game routes
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
