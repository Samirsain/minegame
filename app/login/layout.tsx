import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Login | WinPay - Access Your Account',
  description: 'Login to your WinPay account to play games, track your bets, and withdraw your Paytm cash winnings instantly.',
  alternates: {
    canonical: '/login',
  },
  openGraph: {
    title: 'Login | WinPay - Access Your Account',
    description: 'Login to your WinPay account to play games, track your bets, and withdraw your Paytm cash winnings instantly.',
    url: '/login',
    images: [{ url: '/assets/logo-main.svg', width: 1200, height: 630, alt: 'WinPay Logo' }],
  },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
