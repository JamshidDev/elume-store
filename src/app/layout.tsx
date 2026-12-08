import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://elume.store'),
  title: {
    default: 'Elume Store - Premium Online Shopping',
    template: '%s | Elume Store',
  },
  description: 'Discover premium products at Elume Store. Quality items, fast delivery, and excellent customer service.',
  keywords: ['online store', 'ecommerce', 'premium products', 'shopping'],
  authors: [{ name: 'Elume Store' }],
  creator: 'Elume Store',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://elume.store',
    siteName: 'Elume Store',
    title: 'Elume Store - Premium Online Shopping',
    description: 'Discover premium products at Elume Store.',
    images: [{ url: '/images/og-image.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Elume Store - Premium Online Shopping',
    description: 'Discover premium products at Elume Store.',
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
