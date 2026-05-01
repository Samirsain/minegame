'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sphere, Html, Text3D, Center } from '@react-three/drei'
import { useWallet } from '@/lib/wallet-context'
import { useUser } from '@/lib/user-context'
import { useGameOutcome } from '@/lib/game-outcome-controller'
import { FireParticles, ConfettiExplosion } from '@/components/particle-effects'
import { GameResultPopup } from '@/components/game-result-popup'
import { LiveBettingActivity } from '@/components/live-betting-activity'
import { BetPanel } from '@/components/bet-panel'
import * as THREE from 'three'

const ballColors = [
  '#8b5cf6', // 0 - Violet
  '#10b981', // 1 - Green
  '#10b981', // 2 - Green
  '#10b981', // 3 - Green
  '#10b981', // 4 - Green
  '#8b5cf6', // 5 - Violet
  '#ef4444', // 6 - Red
  '#ef4444', // 7 - Red
  '#ef4444', // 8 - Red
  '#ef4444', // 9 - Red
]

function Ball({ 
  number, 
  initialPosition, 
  isJumping, 
  isWinner, 
  delay,
  shouldExit
}: { 
  number: number
  initialPosition: [number, number, number]
  isJumping: boolean
  isWinner: boolean
  delay: number
  shouldExit: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const timeOffset = useRef(Math.random() * 100)

  useFrame(({ clock }) => {
    if (!groupRef.current) return

    if (isJumping) {
      const t = clock.getElapsedTime() + timeOffset.current + delay
      
      // Random bouncing movement inside sphere
      const bounceY = Math.abs(Math.sin(t * 3)) * 2.5
      const driftX = Math.sin(t * 2 + number) * 1.2
      const driftZ = Math.cos(t * 2.5 + number) * 1.2
      
      groupRef.current.position.x = initialPosition[0] + driftX
      groupRef.current.position.y = initialPosition[1] + bounceY
      groupRef.current.position.z = initialPosition[2] + driftZ
      
      // Numbers rotate with the ball
      groupRef.current.rotation.x += 0.02
      groupRef.current.rotation.y += 0.03
    } else if (shouldExit && isWinner) {
      const t = clock.getElapsedTime() * 2
      groupRef.current.position.x = 0
      groupRef.current.position.y = Math.max(-4.7, 3 - t * 2) // Drop to table surface
      groupRef.current.position.z = Math.min(6.5, 0 + t * 1.5) // Move to front center
      groupRef.current.rotation.y += 0.05
    }
  })

  const scale = shouldExit && isWinner ? 3 : 1

  return (
    <group ref={groupRef} position={initialPosition}>
      <Sphere ref={meshRef} args={[0.5 * scale, 32, 32]}>
        <meshPhysicalMaterial
          color={ballColors[number]}
          metalness={0.3}
          roughness={0.1}
          transmission={0.9}
          thickness={0.8}
          clearcoat={1}
          clearcoatRoughness={0.1}
          emissive={ballColors[number]}
          emissiveIntensity={shouldExit && isWinner ? 2 : 0.3}
          transparent
          opacity={shouldExit && isWinner ? 1 : 0.85}
        />
      </Sphere>
      
      <Center position={[0, 0, 0.5 * scale + 0.01]}>
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={0.35 * scale}
          height={0.05 * scale}
          curveSegments={12}
          bevelEnabled
          bevelThickness={0.01}
          bevelSize={0.01}
          bevelOffset={0}
          bevelSegments={5}
        >
          {number.toString()}
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={shouldExit && isWinner ? 3 : 0.8}
            metalness={0.5}
            roughness={0.2}
          />
        </Text3D>
      </Center>
    </group>
  )
}

function GlassBox() {
  return (
    <group>
      <mesh position={[0, 2, 0]}>
        <sphereGeometry args={[3.5, 64, 64]} />
        <meshPhysicalMaterial
          color="#ffffff"
          metalness={0.05}
          roughness={0.02}
          transmission={0.98}
          thickness={0.3}
          transparent
          opacity={0.3}
          clearcoat={1}
          clearcoatRoughness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      <group position={[0, -5, 6]}>
        {/* Golden table top with ornate edges */}
        <mesh rotation={[-Math.PI / 6, 0, 0]}>
          <cylinderGeometry args={[5, 5.2, 0.4, 64]} />
          <meshStandardMaterial 
            color="#d4af37" 
            metalness={0.8} 
            roughness={0.2}
            emissive="#d4af37"
            emissiveIntensity={0.3}
          />
        </mesh>
        
        {/* Decorative golden rim */}
        <mesh rotation={[-Math.PI / 6, 0, 0]} position={[0, 0.22, 0]}>
          <torusGeometry args={[5.1, 0.08, 16, 100]} />
          <meshStandardMaterial 
            color="#ffd700" 
            metalness={0.9} 
            roughness={0.1}
            emissive="#ffd700"
            emissiveIntensity={0.5}
          />
        </mesh>
        
        {/* Green felt playing surface */}
        <mesh rotation={[-Math.PI / 6, 0, 0]} position={[0, 0.21, 0]}>
          <circleGeometry args={[4.8, 64]} />
          <meshStandardMaterial 
            color="#1a5c33" 
            roughness={0.9}
          />
        </mesh>
        
        {/* Table shadow/base */}
        <mesh rotation={[-Math.PI / 6, 0, 0]} position={[0, -0.3, 0]}>
          <cylinderGeometry args={[4, 3.5, 0.5, 32]} />
          <meshStandardMaterial 
            color="#8b6914" 
            metalness={0.5} 
            roughness={0.4}
          />
        </mesh>
      </group>
    </group>
  )
}

function Chip({ 
  position, 
  color, 
  value,
  delay = 0
}: { 
  position: [number, number, number]
  color: string
  value: number
  delay?: number
}) {
  const meshRef = useRef<THREE.Group>(null)
  const [dropped, setDropped] = useState(false)
  
  useFrame(({ clock }) => {
    if (meshRef.current && !dropped) {
      const t = clock.getElapsedTime() - delay
      if (t > 0) {
        // Chip drops from above with bounce
        const dropY = Math.max(position[1], 5 - t * 8)
        meshRef.current.position.y = dropY
        
        if (dropY <= position[1]) {
          setDropped(true)
        }
      }
      meshRef.current.rotation.y += 0.08
    } else if (meshRef.current && dropped) {
      // Gentle rotation after landing
      meshRef.current.rotation.y += 0.02
    }
  })

  return (
    <group ref={meshRef} position={[position[0], 5, position[2]]}>
      {/* Chip body with casino-style design */}
      <mesh>
        <cylinderGeometry args={[0.5, 0.5, 0.15, 32]} />
        <meshStandardMaterial 
          color={color}
          metalness={0.8}
          roughness={0.15}
          emissive={color}
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {/* White edge stripe */}
      <mesh position={[0, 0, 0]}>
        <torusGeometry args={[0.5, 0.08, 16, 32]} />
        <meshStandardMaterial 
          color="#ffffff"
          metalness={0.9}
          roughness={0.05}
        />
      </mesh>
      
      {/* Golden inner ring */}
      <mesh position={[0, 0, 0]}>
        <torusGeometry args={[0.35, 0.04, 12, 24]} />
        <meshStandardMaterial 
          color="#ffd700"
          metalness={0.95}
          roughness={0.05}
          emissive="#ffd700"
          emissiveIntensity={0.3}
        />
      </mesh>
      
      {/* Value text with glow */}
      <Html center position={[0, 0.08, 0]}>
        <div 
          className="text-white font-bold text-sm px-2 py-1 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(0,0,0,0.9), rgba(0,0,0,0.7))',
            textShadow: '0 0 10px #fff, 0 0 20px #fff',
            border: '2px solid rgba(255,255,255,0.3)'
          }}
        >
          ₹{value}
        </div>
      </Html>
      
      {/* Spotlight on chip */}
      <pointLight position={[0, 2, 0]} intensity={1.5} color="#ffffff" distance={3} />
    </group>
  )
}

function BallLotteryCanvas({ 
  isPlaying, 
  winningNumber, 
  showWinner,
  chips
}: { 
  isPlaying: boolean
  winningNumber: number | null
  showWinner: boolean
  chips: Array<{ id: string; position: [number, number, number]; color: string; value: number }>
}) {
  const ballPositions: [number, number, number][] = [
    [0, 0, 0],
    [-1.5, 0.5, 1],
    [-0.8, 0, -1.2],
    [0.8, 0.5, 0.8],
    [1.5, 0, -0.8],
    [2, 0.5, 0.3],
    [-2, 0, 1],
    [-1.2, 0.5, -1],
    [1.2, 0, 1.2],
    [1.8, 0.5, -1.2],
  ]

  return (
    <Canvas camera={{ position: [0, 4, 14], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 8, 5]} intensity={2} />
      
      <pointLight position={[0, 6, 0]} intensity={3} color="#ffffff" />
      <pointLight position={[-4, 3, 0]} intensity={2} color="#8b5cf6" />
      <pointLight position={[4, 3, 0]} intensity={2} color="#06b6d4" />
      <pointLight position={[0, -3, 8]} intensity={2.5} color="#f59e0b" />
      
      {showWinner && (
        <>
          <spotLight
            position={[0, 10, 8]}
            angle={0.4}
            penumbra={0.5}
            intensity={5}
            color="#ffffff"
            target-position={[0, -5, 6]}
          />
          <pointLight position={[0, -5, 6]} intensity={4} color="#fbbf24" distance={10} />
        </>
      )}
      
      <GlassBox />
      
      {chips.map((chip) => (
        <Chip key={chip.id} position={chip.position} color={chip.color} value={chip.value} />
      ))}
      
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
        <Ball
          key={num}
          number={num}
          initialPosition={ballPositions[num]}
          isJumping={isPlaying && !showWinner}
          isWinner={showWinner && winningNumber === num}
          delay={num * 0.3}
          shouldExit={showWinner}
        />
      ))}
    </Canvas>
  )
}

export function BallLotteryGame() {
  const { balance, placeBet, winBet, clearPendingBet } = useWallet()
  const { incrementGames, incrementWins, checkRegistration } = useUser()
  const { shouldWin, recordOutcome } = useGameOutcome()
  
  const [betAmount, setBetAmount] = useState(10)
  const [selectedGroup, setSelectedGroup] = useState<'violet' | 'green' | 'red' | null>(null)
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showWinner, setShowWinner] = useState(false)
  const [winningNumber, setWinningNumber] = useState<number | null>(null)
  const [showResultPopup, setShowResultPopup] = useState(false)
  const [showFireEffect, setShowFireEffect] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [lastResult, setLastResult] = useState<{ type: 'win' | 'loss' | 'placed'; winAmount: number; betAmount: number } | null>(null)
  const [timer, setTimer] = useState(15)
  const [chips, setChips] = useState<Array<{ id: string; position: [number, number, number]; color: string; value: number }>>([])
  const [betHistory, setBetHistory] = useState<Array<{ user: string; amount: number; selection: string }>>([])

  const handleGroupSelect = (group: 'violet' | 'green' | 'red') => {
    setSelectedGroup(group)
    setSelectedNumber(null)
  }

  const handleNumberSelect = (num: number) => {
    setSelectedNumber(num)
    setSelectedGroup(null)
  }

  const adjustBet = (delta: number) => {
    setBetAmount(prev => Math.max(1, prev + delta))
  }

  const handlePlaceBet = () => {
    if (timer <= 6) { // Changed from 5 to 6 seconds
      return
    }
    
    if (!checkRegistration()) return
    if (selectedGroup === null && selectedNumber === null) return
    if (betAmount > balance || betAmount <= 0) return
    if (isPlaying) return

    if (placeBet(betAmount, 'Ball Lottery')) {
      const chipColor = selectedGroup === 'violet' ? '#8b5cf6' : 
                       selectedGroup === 'green' ? '#10b981' : 
                       selectedGroup === 'red' ? '#ef4444' : '#fbbf24'
      
      const userChipX = (Math.random() - 0.5) * 6
      const userChipZ = (Math.random() - 0.5) * 3 + 4
      
      setChips(prev => [...prev, {
        id: `user-${Date.now()}`,
        position: [userChipX, -4.3, userChipZ] as [number, number, number],
        color: chipColor,
        value: betAmount
      }])
      
      setLastResult({ type: 'placed', winAmount: 0, betAmount })
      setShowResultPopup(true)
      setTimeout(() => setShowResultPopup(false), 2000)
      incrementGames()

      setTimeout(() => {
        setIsPlaying(true)

        const willWin = shouldWin(betAmount, balance)
        let resultNumber: number

        if (willWin) {
          if (selectedNumber !== null) {
            resultNumber = selectedNumber
          } else if (selectedGroup === 'violet') {
            resultNumber = Math.random() < 0.5 ? 0 : 5
          } else if (selectedGroup === 'green') {
            resultNumber = 1 + Math.floor(Math.random() * 4)
          } else {
            resultNumber = 6 + Math.floor(Math.random() * 4)
          }
        } else {
          const excludedNumbers: number[] = []
          if (selectedNumber !== null) {
            excludedNumbers.push(selectedNumber)
          } else if (selectedGroup === 'violet') {
            excludedNumbers.push(0, 5)
          } else if (selectedGroup === 'green') {
            excludedNumbers.push(1, 2, 3, 4)
          } else {
            excludedNumbers.push(6, 7, 8, 9)
          }
          
          const availableNumbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !excludedNumbers.includes(n))
          resultNumber = availableNumbers[Math.floor(Math.random() * availableNumbers.length)]
        }

        setWinningNumber(resultNumber)

        const jumpDuration = 5000 + Math.random() * 5000
        setTimeout(() => {
          setShowWinner(true)
          
          let multiplier = 0
          let won = false

          if (selectedNumber === resultNumber) {
            multiplier = 9
            won = true
          } else if (selectedGroup === 'violet' && [0, 5].includes(resultNumber)) {
            multiplier = 2
            won = true
          } else if (selectedGroup === 'green' && [1, 2, 3, 4].includes(resultNumber)) {
            multiplier = 2
            won = true
          } else if (selectedGroup === 'red' && [6, 7, 8, 9].includes(resultNumber)) {
            multiplier = 2
            won = true
          }

          const winnings = betAmount * multiplier

          if (won) {
            winBet(winnings, 'Ball Lottery')
            setShowFireEffect(true)
            if (multiplier >= 5) {
              setShowConfetti(true)
            }
            incrementWins()
          }

          setLastResult({ type: won ? 'win' : 'loss', winAmount: winnings, betAmount })
          recordOutcome(won)

          setTimeout(() => {
            setShowFireEffect(false)
            setShowConfetti(false)
            setShowResultPopup(true)
          }, 2000)
        }, jumpDuration)
      }, 1000)
    }
  }

  const handleResultPopupClose = () => {
    setShowResultPopup(false)
    if (lastResult?.type === 'placed') return
    clearPendingBet()
    
    setIsPlaying(false)
    setShowWinner(false)
    setWinningNumber(null)
    setSelectedGroup(null)
    setSelectedNumber(null)
  }

  useEffect(() => {
    if (!isPlaying && !showWinner) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            return 15
          }
          
          if (prev === 6) {
            setTimeout(() => {}, 2000)
          }
          
          return prev - 1
        })
      }, 1000)
      
      return () => clearInterval(interval)
    }
  }, [isPlaying, showWinner])

  useEffect(() => {
    if (showResultPopup) {
      const timeout = setTimeout(() => {
        handleResultPopupClose()
      }, 3000) // Auto-close after 3 seconds
      
      return () => clearTimeout(timeout)
    }
  }, [showResultPopup])

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPlaying && timer > 6) { // Changed from 5 to 6
        const fakeUsers = ['Player1', 'VIP_User', 'HighRoller', 'King123', 'Winner99', 'Lucky777']
        const randomUser = fakeUsers[Math.floor(Math.random() * fakeUsers.length)]
        
        const randomAmount = [500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000][Math.floor(Math.random() * 10)]
        const randomSelection = ['0,5', '1-4', '6-9', `Single-${Math.floor(Math.random() * 10)}`][Math.floor(Math.random() * 4)]
        
        setBetHistory(prev => [...prev.slice(-9), { user: randomUser, amount: randomAmount, selection: randomSelection }])
        
        const numChips = Math.ceil(randomAmount / 1000) // 1 chip per 1000
        const chipColors = ['#fbbf24', '#ef4444', '#8b5cf6', '#10b981']
        const randomColor = chipColors[Math.floor(Math.random() * chipColors.length)]
        
        for (let i = 0; i < Math.min(numChips, 5); i++) {
          const randomX = (Math.random() - 0.5) * 8
          const randomZ = (Math.random() - 0.5) * 4 + 4
          
          setTimeout(() => {
            setChips(prev => [...prev, {
              id: `${Date.now()}-${Math.random()}-${i}`,
              position: [randomX, -4.3, randomZ] as [number, number, number],
              color: randomColor,
              value: Math.floor(randomAmount / numChips)
            }])
          }, i * 150) // Stagger chip drops
        }
      }
    }, 1500) // More frequent for higher activity
    
    return () => clearInterval(interval)
  }, [isPlaying, timer])

  const canPlaceBet = (selectedGroup !== null || selectedNumber !== null) && 
                      betAmount > 0 && 
                      betAmount <= balance && 
                      !isPlaying && 
                      timer > 6

  return (
    <div className="w-full min-h-screen flex flex-col bg-background text-foreground relative pt-20 pb-96">
      <div 
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat opacity-15"
        style={{
          backgroundImage: 'url(/casino-background-luxury.jpg)',
          filter: 'blur(3px)',
        }}
      />
      
      <FireParticles show={showFireEffect} />
      <ConfettiExplosion active={showConfetti} />

      <div className="flex-1 relative overflow-y-auto px-4 pt-4 space-y-4">
        
        {/* ── Header Status ────────────────────────────── */}
        <div className="flex items-center justify-between rounded-3xl p-4 bg-card border border-border shadow-sm">
          <div>
            <div className="text-[10px] font-bold tracking-[3px] uppercase mb-1 text-muted-foreground">Next Round In</div>
            <div className="flex items-baseline gap-1">
              <span className={`text-3xl font-bold transition-all ${timer <= 6 ? 'animate-pulse' : ''}`}
                style={{ color: timer <= 6 ? '#ff3d57' : '#00e676', textShadow: timer <= 6 ? '0 0 20px rgba(255,61,87,0.5)' : 'none' }}>
                {timer}
              </span>
              <span className="text-muted-foreground font-bold">s</span>
            </div>
          </div>
          {timer <= 6 && (
            <div className="px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-widest uppercase animate-pulse bg-destructive/10 border border-destructive/30 text-destructive">
              Betting Closed
            </div>
          )}
        </div>

        {/* ── 3D Canvas Arena ─────────────────────────── */}
        <div className="w-full h-[360px] relative rounded-3xl overflow-hidden bg-secondary border border-border shadow-inner">
          <BallLotteryCanvas
            isPlaying={isPlaying}
            winningNumber={winningNumber}
            showWinner={showWinner}
            chips={chips}
          />
          
          <AnimatePresence>
            {showWinner && winningNumber !== null && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
                <div className="flex flex-col items-center p-6 rounded-[2rem] bg-card"
                  style={{
                    border: `1px solid ${ballColors[winningNumber]}55`,
                    boxShadow: `0 0 40px ${ballColors[winningNumber]}33, inset 0 0 20px ${ballColors[winningNumber]}22`
                  }}>
                  <div className="text-[10px] font-bold tracking-[4px] uppercase mb-2 text-muted-foreground">Winning Number</div>
                  <div className="text-8xl font-bold animate-pulse font-timer"
                    style={{
                      fontFamily: "'JetBrains Mono',monospace",
                      color: ballColors[winningNumber],
                      textShadow: `0 0 40px ${ballColors[winningNumber]}88, 0 0 80px ${ballColors[winningNumber]}44`
                    }}>
                    {winningNumber}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Color Groups ────────────────────────────── */}
        <div>
          <div className="text-[10px] font-bold tracking-[3px] uppercase mb-2 px-1 text-muted-foreground">Color Groups (2x Payout)</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'violet', label: 'Violet', nums: '0, 5', color: '#8b5cf6' },
              { id: 'green', label: 'Green', nums: '1–4', color: '#10b981' },
              { id: 'red', label: 'Red', nums: '6–9', color: '#ef4444' }
            ].map(group => (
              <motion.button key={group.id}
                onClick={() => handleGroupSelect(group.id as any)}
                disabled={isPlaying || timer <= 6}
                whileTap={(!isPlaying && timer > 6) ? { scale: 0.92 } : {}}
                className={`rounded-2xl p-3 text-center flex flex-col items-center justify-center transition-all disabled:opacity-50 border shadow-sm ${
                  selectedGroup === group.id ? 'bg-primary/10 border-primary' : 'bg-card border-border'
                }`}>
                <div className="text-lg font-bold mb-0.5 font-timer" style={{ color: selectedGroup === group.id ? group.color : 'var(--foreground)' }}>{group.nums}</div>
                <div className="text-[9px] font-bold tracking-widest uppercase" style={{ color: selectedGroup === group.id ? group.color : 'var(--muted-foreground)' }}>{group.label}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* ── Single Numbers ──────────────────────────── */}
        <div>
          <div className="text-[10px] font-bold tracking-[3px] uppercase mb-2 px-1 text-muted-foreground">Single Numbers (9x Payout)</div>
          <div className="grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <motion.button key={num}
                onClick={() => handleNumberSelect(num)}
                disabled={isPlaying || timer <= 6}
                whileTap={(!isPlaying && timer > 6) ? { scale: 0.88 } : {}}
                className={`aspect-square rounded-[1rem] flex flex-col items-center justify-center relative overflow-hidden transition-all disabled:opacity-50 border shadow-sm ${
                  selectedNumber === num ? 'bg-primary/10 border-primary' : 'bg-card border-border'
                }`}>
                <div className="text-xl font-bold font-timer" style={{ color: selectedNumber === num ? ballColors[num] : 'var(--foreground)', textShadow: selectedNumber === num ? `0 0 10px ${ballColors[num]}` : 'none' }}>{num}</div>
              </motion.button>
            ))}
          </div>
        </div>

        <LiveBettingActivity gameName="Ball Lottery" />
      </div>

      {lastResult && (
        <GameResultPopup
          isOpen={showResultPopup}
          result={lastResult.type}
          betAmount={lastResult.betAmount}
          winAmount={lastResult.winAmount}
          onClose={handleResultPopupClose}
          message={lastResult.type === 'placed' ? undefined : `Winning Number: ${winningNumber}`}
        />
      )}

      <div className="fixed bottom-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-t border-border pb-[max(16px,env(safe-area-inset-bottom))]">
        <div className="max-w-[448px] mx-auto px-4 pt-3 space-y-3">
          <BetPanel
            betAmount={betAmount}
            balance={balance}
            disabled={isPlaying || timer <= 6}
            onAdjust={adjustBet}
            onSetAmount={setBetAmount}
            onAction={handlePlaceBet}
            actionLabel={timer <= 6 ? 'Betting Closed' : 'Place Bet'}
            actionDisabled={!canPlaceBet}
            actionColor="gold"
            quickAmounts={[10, 50, 100, 500]}
          />
        </div>
      </div>
    </div>
  )
}
