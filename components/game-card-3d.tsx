'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Text3D } from '@react-three/drei'
import * as THREE from 'three'

interface Game {
  id: string
  title: string
  color: string
}

export function GameCard3D({ game }: { game: Game }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1
    }
  })

  return (
    <group ref={groupRef}>
      <RoundedBox
        ref={meshRef}
        args={[2.5, 3.5, 0.3]}
        radius={0.1}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={game.color}
          metalness={0.8}
          roughness={0.2}
          emissive={game.color}
          emissiveIntensity={0.3}
        />
      </RoundedBox>
      
      {/* Game icon placeholder - using simple geometry */}
      {game.id === 'plinko' && (
        <group position={[0, 0.5, 0.2]}>
          {Array.from({ length: 5 }).map((_, i) => (
            <mesh key={i} position={[(i - 2) * 0.4, 0, 0]}>
              <sphereGeometry args={[0.08, 16, 16]} />
              <meshStandardMaterial color="#ffffff" metalness={0.9} roughness={0.1} />
            </mesh>
          ))}
        </group>
      )}
      
      {game.id === 'ludo-dice' && (
        <mesh position={[0, 0.5, 0.2]} rotation={[0.3, 0.3, 0]}>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshStandardMaterial color="#ffffff" metalness={0.8} roughness={0.3} />
        </mesh>
      )}
      
      {game.id === 'color-prediction' && (
        <group position={[0, 0.5, 0.2]}>
          <mesh position={[-0.35, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.1, 32]} />
            <meshStandardMaterial color="#ef4444" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.1, 32]} />
            <meshStandardMaterial color="#3b82f6" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.35, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.1, 32]} />
            <meshStandardMaterial color="#22c55e" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      )}
      
      {game.id === 'aviator' && (
        <mesh position={[0, 0.5, 0.2]} rotation={[0, 0, -0.3]}>
          <coneGeometry args={[0.3, 0.8, 3]} />
          <meshStandardMaterial color="#ffffff" metalness={0.9} roughness={0.1} />
        </mesh>
      )}
    </group>
  )
}
