'use client'

import { useEffect, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'

export function NumberTicker({ value, className }: { value: number; className?: string }) {
  const [hasMounted, setHasMounted] = useState(false)
  const springValue = useSpring(0, { bounce: 0, duration: 2000 })
  
  useEffect(() => {
    setHasMounted(true)
    springValue.set(value)
  }, [value, springValue])

  const display = useTransform(springValue, (current) => 
    current.toFixed(2)
  )

  if (!hasMounted) return <span className={className}>{value.toFixed(2)}</span>

  return (
    <motion.span className={className}>
      {display}
    </motion.span>
  )
}
