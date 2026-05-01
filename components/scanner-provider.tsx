'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

interface ScannerContextType {
  setDepositAmount: (amount: number | null) => void
  depositAmount: number | null
}

const ScannerContext = createContext<ScannerContextType | undefined>(undefined)

export function ScannerProvider({ children }: { children: ReactNode }) {
  const [depositAmount, setDepositAmount] = useState<number | null>(null)

  return (
    <ScannerContext.Provider value={{ setDepositAmount, depositAmount }}>
      {children}
    </ScannerContext.Provider>
  )
}

export function useScannerAmount() {
  const context = useContext(ScannerContext)
  if (!context) {
    throw new Error('useScannerAmount must be used within ScannerProvider')
  }
  return context
}
