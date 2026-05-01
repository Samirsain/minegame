import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Register | WinPay - Create Account & Get ₹225 Bonus',
  description: 'Join WinPay today! Create your account to play games and win real Paytm cash daily. Register now and get an instant ₹225 welcome bonus.',
  alternates: {
    canonical: '/register',
  },
  openGraph: {
    title: 'Register | WinPay - Create Account & Get ₹225 Bonus',
    description: 'Join WinPay today! Create your account to play games and win real Paytm cash daily. Register now and get an instant ₹225 welcome bonus.',
    url: '/register',
    images: [{ url: '/assets/logo-main.svg', width: 1200, height: 630, alt: 'WinPay Logo' }],
  },
}

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
