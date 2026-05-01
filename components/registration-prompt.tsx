'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { UserPlus, Gift, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface RegistrationPromptProps {
  isOpen: boolean
  onClose: () => void
}

export function RegistrationPrompt({ isOpen, onClose }: RegistrationPromptProps) {
  const router = useRouter()

  const handleRegister = () => {
    onClose()
    router.push('/register')
  }

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
            >
              <Card className="glossy p-8 max-w-md relative overflow-hidden">
                {/* Animated background effects */}
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 180, 360],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-accent/20 to-purple-500/20 rounded-full blur-3xl"
                />
                <motion.div
                  animate={{
                    scale: [1.2, 1, 1.2],
                    rotate: [360, 180, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-primary/20 to-green-500/20 rounded-full blur-3xl"
                />

                <div className="relative z-10 text-center space-y-6">
                  {/* Icon with animation */}
                  <motion.div
                    animate={{
                      y: [0, -10, 0],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-accent via-purple-500 to-pink-500 mx-auto"
                  >
                    <UserPlus className="w-12 h-12 text-white" />
                  </motion.div>

                  {/* Title */}
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold neon-glow">
                      Register First!
                    </h2>
                    <p className="text-lg text-muted-foreground">
                      Join AREA025 Gaming to start playing
                    </p>
                  </div>

                  {/* Benefits */}
                  <div className="space-y-3 text-left bg-background/50 rounded-xl p-4">
                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                        <Gift className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <p className="font-bold text-white">₹225 Welcome Bonus</p>
                        <p className="text-sm text-muted-foreground">Instant credit on registration</p>
                      </div>
                    </motion.div>

                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="font-bold text-white">Play All Games</p>
                        <p className="text-sm text-muted-foreground">Access to Plinko, Aviator & more</p>
                      </div>
                    </motion.div>
                  </div>

                  {/* Buttons */}
                  <div className="space-y-3 pt-4">
                    <Button
                      onClick={handleRegister}
                      className="w-full glossy hover:neon-border text-lg py-6 bg-gradient-to-r from-accent to-purple-500"
                    >
                      <UserPlus className="w-5 h-5 mr-2" />
                      Register Now & Get ₹225
                    </Button>
                    
                    <Button
                      onClick={onClose}
                      variant="outline"
                      className="w-full glossy"
                    >
                      Maybe Later
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
