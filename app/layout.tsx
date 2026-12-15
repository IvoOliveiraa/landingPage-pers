import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Script from 'next/script'
import './globals.css'
import { seo } from '@/lib/seo'

export const metadata: Metadata = {
  title: seo.title, description: seo.description, keywords: seo.keywords,
  alternates: { canonical: 'https://paulodaspersianas.com.br/' },
  icons: { icon: '/assets/logo/favicon.ico' },
}
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-white font-sans text-tinta">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(seo.schema) }} />
        {children}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-2NLCSRMW1F" strategy="afterInteractive" />
        <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-2NLCSRMW1F');`}</Script>
      </body>
    </html>
  )
}
