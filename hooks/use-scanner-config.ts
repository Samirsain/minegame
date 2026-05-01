'use client'

import { useState, useEffect, useCallback } from 'react'

interface ScannerConfig {
  upiId: string
  qrCode: string
  lastUpdated: string
}

export function useScannerConfig() {
  const [config, setConfig] = useState<ScannerConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchConfig = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/scanner', {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch scanner config')
      }

      const data = await response.json()
      setConfig(data)
      
      // Fallback: also save to localStorage
      if (data.upiId) {
        localStorage.setItem('admin-upi-id', data.upiId)
      }
      if (data.qrCode) {
        localStorage.setItem('admin-qr-code', data.qrCode)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      
      // Fallback to localStorage if API fails
      const savedUpiId = localStorage.getItem('admin-upi-id')
      const savedQrCode = localStorage.getItem('admin-qr-code')
      
      if (savedUpiId) {
        setConfig({
          upiId: savedUpiId,
          qrCode: savedQrCode || '',
          lastUpdated: new Date().toISOString()
        })
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const updateConfig = useCallback(async (newConfig: Partial<ScannerConfig>) => {
    try {
      const response = await fetch('/api/scanner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate, proxy-revalidate',
        },
        body: JSON.stringify(newConfig)
      })

      if (!response.ok) {
        throw new Error('Failed to update scanner config')
      }

      const data = await response.json()
      setConfig(data.config)
      return { success: true }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMsg)
      return { success: false, error: errorMsg }
    }
  }, [])

  // Fetch config on mount
  useEffect(() => {
    fetchConfig()
    
    // Poll for changes every 30 seconds to detect admin updates
    const interval = setInterval(fetchConfig, 30000)
    
    return () => clearInterval(interval)
  }, [fetchConfig])

  return {
    config,
    loading,
    error,
    fetchConfig,
    updateConfig,
    upiId: config?.upiId || 'area025@ptaxis',
    qrCode: config?.qrCode || ''
  }
}
