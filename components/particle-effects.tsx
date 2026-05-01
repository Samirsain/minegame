'use client'

import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Money particle effect
export function MoneyParticles() {
  const particlesRef = useRef<THREE.Points>(null)
  const particlesData = useRef({
    positions: new Float32Array(300),
    velocities: new Float32Array(300),
  })

  useEffect(() => {
    const { positions, velocities } = particlesData.current
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = (Math.random() - 0.5) * 8
      positions[i + 1] = 6
      positions[i + 2] = (Math.random() - 0.5) * 2
      velocities[i] = (Math.random() - 0.5) * 0.15
      velocities[i + 1] = -0.08 - Math.random() * 0.05
      velocities[i + 2] = (Math.random() - 0.5) * 0.1
    }
  }, [])

  useFrame(() => {
    if (particlesRef.current) {
      const { positions, velocities } = particlesData.current
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] += velocities[i]
        positions[i + 1] += velocities[i + 1]
        positions[i + 2] += velocities[i + 2]
        velocities[i + 1] -= 0.001

        if (positions[i + 1] < -3) {
          positions[i + 1] = 6
          velocities[i + 1] = -0.08 - Math.random() * 0.05
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={100}
          array={particlesData.current.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.3}
        color="#fbbf24"
        sizeAttenuation
        transparent
        opacity={0.8}
      />
    </points>
  )
}

// Fire particles effect (CSS-based for performance)
export function FireParticles({ show }: { show: boolean }) {
  if (!show) return null

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-full animate-pulse"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `hsl(${Math.random() > 0.5 ? 0 : 30}, 100%, ${Math.random() * 30 + 50}%)`,
            animationName: 'fireRise',
            animationDuration: `${Math.random() * 2 + 1}s`,
            animationTimingFunction: 'ease-out',
            animationFillMode: 'forwards',
            animationDelay: `${i * 0.05}s`,
          }}
        />
      ))}
    </div>
  )
}

// Confetti effect
export function ConfettiExplosion({ active }: { active: boolean }) {
  if (!active) return null

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 30 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-4 animate-spin"
          style={{
            left: `50%`,
            top: `50%`,
            background: i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#ef4444' : '#8b5cf6',
            transform: `rotate(${i * 12}deg) translateY(-50%)`,
            animationName: 'confetti',
            animationDuration: `${Math.random() * 2 + 1.5}s`,
            animationTimingFunction: 'ease-out',
            animationFillMode: 'forwards',
            animationDelay: `0s`,
            marginLeft: `-2px`,
            marginTop: `-20px`,
          }}
        />
      ))}

      <style>{`
        @keyframes fireRise {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-100px) scale(0);
          }
        }
        
        @keyframes confetti {
          0% {
            opacity: 1;
            transform: rotate(0) translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: rotate(360deg) translateY(150px) scale(0.5);
          }
        }
      `}</style>
    </div>
  )
}
