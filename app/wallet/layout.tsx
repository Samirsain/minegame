'use client'

import { WalletProvider } from '@/lib/wallet-context'
import { UserProvider } from '@/lib/user-context'

export default function WalletLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <WalletProvider>
      <UserProvider>
        {children}
      </UserProvider>
    </WalletProvider>
  )
}
