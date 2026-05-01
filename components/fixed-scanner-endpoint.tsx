'use client'

import { useState, useEffect } from 'react'
import { useScannerConfig } from '@/hooks/use-scanner-config'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Copy, QrCode, X, Check } from 'lucide-react'
import QRCode from 'qrcode'
import { motion, AnimatePresence } from 'framer-motion'

interface FixedScannerEndpointProps {
  amount?: number;
}

// Helper function to generate random amount variation
function getVariedAmount(amount: number): number {
  // Vary the amount by -3 to +0 (so it's less than or equal to requested amount)
  const variation = Math.floor(Math.random() * 4); // 0, 1, 2, or 3
  return Math.max(1, amount - variation);
}

export function FixedScannerEndpoint({ amount }: FixedScannerEndpointProps) {
  const { upiId, qrCode: adminQrCode } = useScannerConfig()
  const [isOpen, setIsOpen] = useState(false)
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [displayAmount, setDisplayAmount] = useState<number | null>(null)

  useEffect(() => {
    // Generate QR code when component mounts or upiId/amount changes
    if (upiId && !adminQrCode) {
      let finalAmount = amount;
      if (amount) {
        finalAmount = getVariedAmount(amount);
        setDisplayAmount(finalAmount);
      }

      const upiString = finalAmount 
        ? `upi://pay?pa=${upiId}&pn=WinPay Gaming&am=${finalAmount}&cu=INR&tn=Deposit to wallet`
        : `upi://pay?pa=${upiId}&pn=WinPay Gaming&cu=INR&tn=Deposit to wallet`;
      
      QRCode.toDataURL(upiString, { width: 300, margin: 2 })
        .then(url => {
          setQrCodeUrl(url)
        })
        .catch(err => {
          console.error('[v0] QR Code generation error:', err)
        })
    } else if (adminQrCode) {
      setQrCodeUrl(adminQrCode)
      if (amount) {
        setDisplayAmount(getVariedAmount(amount))
      }
    }
  }, [upiId, adminQrCode, amount])

  const copyUpiId = () => {
    navigator.clipboard.writeText(upiId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      {/* Fixed Floating Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-40"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-full w-16 h-16 shadow-2xl shadow-accent/50 hover:shadow-accent/80 transition-all hover:scale-110 bg-gradient-to-r from-accent to-primary"
          size="icon"
        >
          <QrCode className="w-6 h-6" />
        </Button>
      </motion.div>

      {/* Scanner Endpoint Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              className="w-full sm:max-w-md"
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="glass border-accent/50 shadow-2xl shadow-accent/30">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold">Pay with UPI</h2>
                      {displayAmount ? (
                        <p className="text-sm text-accent font-semibold">₹{displayAmount} to pay</p>
                      ) : (
                        <p className="text-sm text-muted-foreground">Send money instantly</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsOpen(false)}
                      className="h-8 w-8"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* UPI ID Display */}
                  <div className="mb-6">
                    <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide font-semibold">
                      UPI ID
                    </p>
                    <div className="flex items-center gap-3 bg-gradient-to-r from-accent/20 to-primary/20 rounded-lg p-4 border border-accent/50">
                      <div className="flex-1">
                        <p className="text-lg font-mono font-bold text-accent">
                          {upiId}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={copyUpiId}
                        className="glossy h-9 w-9 flex-shrink-0 hover:bg-accent/20"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    {copied && (
                      <p className="text-xs text-green-500 mt-2 font-semibold animate-pulse">
                        ✓ Copied to clipboard
                      </p>
                    )}
                  </div>

                  {/* QR Code */}
                  {qrCodeUrl && (
                    <div className="mb-6">
                      <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide font-semibold">
                        QR Code
                      </p>
                      <div className="flex justify-center bg-white rounded-lg p-4 border border-accent/50">
                        <img
                          src={qrCodeUrl}
                          alt="UPI QR Code"
                          className="w-48 h-48"
                        />
                      </div>
                    </div>
                  )}

                  {/* Info Text */}
                  <div className="glass p-4 rounded-lg border border-accent/30 bg-accent/5">
                    <p className="text-sm text-muted-foreground text-center">
                      Scan with any UPI app or copy the UPI ID above to send money
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
