'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface UserProfile {
  id?: string
  name: string
  mobile: string
  avatar: string
  totalWins: number
  totalGames: number
  winRate: number
  isRegistered: boolean
  referralCode?: string
}

interface UserContextType {
  user: UserProfile
  updateProfile: (updates: Partial<UserProfile>) => void
  incrementGames: () => void
  incrementWins: () => void
  checkRegistration: () => boolean
  logout: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

const profileAvatars = [
  '/gaming-avatar-cyberpunk-male.jpg',
  '/gaming-avatar-neon-female.jpg',
  '/gaming-avatar-futuristic-male.jpg',
  '/gaming-avatar-tech-female.jpg',
  '/gaming-avatar-digital-male.jpg'
]

function getAvatarForUser(mobile: string): string {
  if (!mobile) return profileAvatars[0]
  const hash = mobile.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return profileAvatars[hash % profileAvatars.length]
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>({
    name: 'Player',
    mobile: '',
    avatar: profileAvatars[0],
    totalWins: 0,
    totalGames: 0,
    winRate: 0,
    isRegistered: false,
  })

  useEffect(() => {
    const loadSession = async () => {
      try {
        const res = await fetch('/api/auth/session')
        
        if (!res.ok) {
          // Silent fallback to local storage
          const localRegistered = localStorage.getItem('user-registered') === 'true'
          if (localRegistered) {
            setUser(prev => ({
              ...prev,
              isRegistered: true,
              name: localStorage.getItem('user-name') || 'Player',
              mobile: localStorage.getItem('user-mobile') || '',
              avatar: getAvatarForUser(localStorage.getItem('user-mobile') || ''),
            }))
          }
          return
        }

        const data = await res.json()

        if (data.authenticated && data.user) {
          setUser(prev => ({
            ...prev,
            ...data.user,
            isRegistered: true,
            avatar: data.user.avatar || getAvatarForUser(data.user.mobile || ''),
          }))
          localStorage.setItem('user-registered', 'true')
        } else {
          // Check local fast-path fallback
          const localRegistered = localStorage.getItem('user-registered') === 'true'
          if (localRegistered) {
            setUser(prev => ({
              ...prev,
              isRegistered: true,
              name: localStorage.getItem('user-name') || 'Player',
              mobile: localStorage.getItem('user-mobile') || '',
              avatar: getAvatarForUser(localStorage.getItem('user-mobile') || ''),
            }))
          }
        }
      } catch (error) {
        // Fallback gracefully without console error spam
        const localRegistered = localStorage.getItem('user-registered') === 'true'
        if (localRegistered) {
          setUser(prev => ({
            ...prev,
            isRegistered: true,
            name: localStorage.getItem('user-name') || 'Player',
            mobile: localStorage.getItem('user-mobile') || '',
            avatar: getAvatarForUser(localStorage.getItem('user-mobile') || ''),
          }))
        }
      }
    }
    
    loadSession()
    
    // Listen for storage events across tabs to handle auth state syncing
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'user-registered') {
            loadSession();
        }
    }
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);

  }, [])

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...updates }))
  }

  const incrementGames = () => {
    setUser(prev => {
      const totalGames = prev.totalGames + 1
      const winRate = prev.totalWins / totalGames
      return { ...prev, totalGames, winRate }
    })
  }

  const incrementWins = () => {
    setUser(prev => {
      const totalWins = prev.totalWins + 1
      const winRate = totalWins / prev.totalGames
      return { ...prev, totalWins, winRate }
    })
  }

  const checkRegistration = () => {
    return user.isRegistered
  }

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser({
        name: 'Player',
        mobile: '',
        avatar: profileAvatars[0],
        totalWins: 0,
        totalGames: 0,
        winRate: 0,
        isRegistered: false,
      })
      localStorage.removeItem('user-registered')
      localStorage.removeItem('user-name')
      localStorage.removeItem('user-mobile')
      localStorage.removeItem('user-password')
      window.location.href = '/'
    } catch (error) {
      console.error('Logout failed', error)
    }
  }

  return (
    <UserContext.Provider value={{ user, updateProfile, incrementGames, incrementWins, checkRegistration, logout }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}
