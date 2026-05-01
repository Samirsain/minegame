import type { Metadata, Viewport } from 'next'
import './globals.css'
import { ScannerProvider } from '@/components/scanner-provider'
import { Toaster } from '@/components/ui/sonner'
import { AppInstallPopup } from '@/components/app-install-popup'
import { AuthGuard } from '@/components/auth-guard'
import { PWAInstallProvider } from '@/lib/pwa-install-context'
import { FloatingAction } from '@/components/floating-action'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#f5a623',
}

export const metadata: Metadata = {
  title: "WinPay — ₹225 Free Cash | India's #1 Paytm Earning App",
  description: "WinPay pe register karo aur pao ₹225 FREE Paytm Cash turant! India ka sabse trusted earning app — daily games, refer & earn, instant withdrawal. Abhi join karo!",
  keywords: ['paisa win', 'free paytm cash', 'earn money online india', 'refer and earn', 'WinPay app', 'free 225 rupees', 'paytm earning app'],
  generator: 'Next.js',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://www.WinPay.online'),
  alternates: {
    canonical: '/',
  },
  manifest: '/manifest.json',
  verification: {
    google: ['fxAWQVcQLSxv7ne7c5gNNaLB65SmfkazhpDRIYXUWEc', 'cC826t4NtbY7TbqE6ZbvbiwCgmS6YytITNC1gila140'],
  },
  icons: {
    icon: [
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon.ico' }
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: "WinPay — ₹225 FREE Paytm Cash on Sign Up!",
    description: "Abhi register karo aur pao ₹225 Paytm Cash bilkul FREE. Daily games khelo, refer karo, aur unlimited kamaai karo!",
    url: '/',
    siteName: 'WinPay',
    images: [
      {
        url: '/assets/logo-main.svg', // Fallback, using logo if og-banner.jpg is missing
        width: 1200,
        height: 630,
        alt: 'WinPay Logo',
      },
    ],
    type: 'website',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: "WinPay — ₹225 FREE Paytm Cash!",
    description: "Register karo, ₹225 pao, aur roz kamaao. Instant Paytm withdrawal!",
    images: ['/assets/logo-main.svg'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'WinPay',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {/* Google Search Console Verification */}
        <meta name="google-site-verification" content="fxAWQVcQLSxv7ne7c5gNNaLB65SmfkazhpDRIYXUWEc" />
        <meta name="google-site-verification" content="cC826t4NtbY7TbqE6ZbvbiwCgmS6YytITNC1gila140" />
        {/* Google Fonts - Eclipse Gilt */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* PWA Tags */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="WinPay" />
        <link rel="apple-touch-icon" href="/android-chrome-192x192.png" />
        {/* Material Symbols */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        {/* Google Analytics */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-78887WC6FW"
        ></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-78887WC6FW');
            `,
          }}
        ></script>
        {/* Service Worker Registration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(reg) {
                    console.log('SW registered:', reg.scope);
                  }).catch(function(err) {
                    console.log('SW registration failed:', err);
                  });
                });
              }
            `,
          }}
        ></script>
        {/* FB/IG In-App Browser to Chrome Redirect */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var ua = navigator.userAgent || navigator.vendor || window.opera;
                var isFB = (ua.indexOf("FBAN") > -1) || (ua.indexOf("FBAV") > -1) || (ua.indexOf("Instagram") > -1);
                if (isFB) {
                  var currentUrl = window.location.href;
                  var isAndroid = /android/i.test(ua);
                  if (isAndroid) {
                    var cleanUrl = currentUrl.replace('https://', '').replace('http://', '');
                    window.location.href = "intent://" + cleanUrl + "#Intent;scheme=https;package=com.android.chrome;end";
                  }
                }
              })();
            `,
          }}
        ></script>
      </head>
      <body className="font-sans antialiased bg-background text-on-surface" suppressHydrationWarning>
        <PWAInstallProvider>
          <ScannerProvider>
            <div className="app-shell">
              <AuthGuard>
                {children}
              </AuthGuard>
              <AppInstallPopup />
              <FloatingAction />
              <Toaster theme="dark" position="top-center" />
            </div>
          </ScannerProvider>
        </PWAInstallProvider>
      </body>
    </html>
  )
}
