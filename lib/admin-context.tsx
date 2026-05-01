'use client'

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'

// Simple password hashing (use bcrypt in production)
function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16)
}

interface GameActivity {
  game: string
  activeUsers: number
  totalBets: number
  lastUpdated: Date
}

interface UserData {
  id: string
  username: string
  mobile: string
  balance: number
  totalProfit: number
  totalGames: number
  totalWins: number
  lastActive: Date
  currentGame?: string
}

interface AdminContextType {
  isAuthenticated: boolean
  adminRegistered: boolean
  adminUsername: string | null
  login: (username: string, password: string) => boolean
  logout: () => void
  register: (username: string, password: string) => { success: boolean; message: string }
  gameActivities: GameActivity[]
  users: UserData[]
  updateUserBalance: (userId: string, newBalance: number) => void
  addBalance: (userId: string, amount: number) => void
  deductBalance: (userId: string, amount: number) => void
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminRegistered, setAdminRegistered] = useState(false)
  const [adminUsername, setAdminUsername] = useState<string | null>(null)
  const [adminPasswordHash, setAdminPasswordHash] = useState<string | null>(null)
  const [gameActivities, setGameActivities] = useState<GameActivity[]>([
    { game: 'Ludo Dice', activeUsers: 12, totalBets: 45200, lastUpdated: new Date() },
    { game: 'Color Prediction', activeUsers: 18, totalBets: 67800, lastUpdated: new Date() },
    { game: 'Ball Lottery', activeUsers: 9, totalBets: 34500, lastUpdated: new Date() },
    { game: 'Aviator', activeUsers: 15, totalBets: 52300, lastUpdated: new Date() },
  ])
  const [users, setUsers] = useState<UserData[]>([])

  useEffect(() => {
    // Load admin registration data
    const storedAdminUsername = localStorage.getItem('admin-username')
    const storedAdminPasswordHash = localStorage.getItem('admin-password-hash')
    
    if (storedAdminUsername && storedAdminPasswordHash) {
      setAdminRegistered(true)
      setAdminUsername(storedAdminUsername)
      setAdminPasswordHash(storedAdminPasswordHash)
    }

    // Load users data
    const storedUsers = localStorage.getItem('admin-users-data')
    if (storedUsers) {
      try {
        const parsed = JSON.parse(storedUsers)
        setUsers(parsed.map((u: any) => ({
          ...u,
          lastActive: new Date(u.lastActive)
        })))
      } catch (e) {
        // Generate initial mock data
        generateMockUsers()
      }
    } else {
      generateMockUsers()
    }
  }, [])

  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem('admin-users-data', JSON.stringify(users))
    }
  }, [users])

  const generateMockUsers = () => {
    const mockUsers: UserData[] = Array.from({ length: 20 }, (_, i) => ({
      id: `user_${i + 1}`,
      username: `Player${i + 1}`,
      mobile: `+91 ${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
      balance: Math.floor(Math.random() * 50000),
      totalProfit: Math.floor(Math.random() * 10000),
      totalGames: Math.floor(Math.random() * 100),
      totalWins: Math.floor(Math.random() * 50),
      lastActive: new Date(Date.now() - Math.random() * 86400000),
      currentGame: Math.random() > 0.6 ? ['Ludo Dice', 'Color Prediction', 'Ball Lottery', 'Aviator'][Math.floor(Math.random() * 4)] : undefined
    }))
    setUsers(mockUsers)
  }

  const register = useCallback((username: string, password: string) => {
    if (!adminRegistered) {
      if (username.length < 3) {
        return { success: false, message: 'Username must be at least 3 characters' }
      }
      if (password.length < 8) {
        return { success: false, message: 'Password must be at least 8 characters' }
      }
      if (!/[A-Z]/.test(password)) {
        return { success: false, message: 'Password must contain at least one uppercase letter' }
      }
      if (!/[0-9]/.test(password)) {
        return { success: false, message: 'Password must contain at least one number' }
      }
      if (!/[!@#$%^&*]/.test(password)) {
        return { success: false, message: 'Password must contain at least one special character (!@#$%^&*)' }
      }

      const passwordHash = simpleHash(password)
      setAdminRegistered(true)
      setAdminUsername(username)
      setAdminPasswordHash(passwordHash)
      localStorage.setItem('admin-username', username)
      localStorage.setItem('admin-password-hash', passwordHash)
      
      return { success: true, message: 'Admin account created successfully!' }
    }
    return { success: false, message: 'Admin account already registered' }
  }, [adminRegistered])

  const login = useCallback((username: string, password: string) => {
    if (!adminRegistered) {
      return false
    }
    
    const passwordHash = simpleHash(password)
    if (username === adminUsername && passwordHash === adminPasswordHash) {
      setIsAuthenticated(true)
      localStorage.setItem('admin-session', 'true')
      return true
    }
    return false
  }, [adminRegistered, adminUsername, adminPasswordHash])

  const logout = useCallback(() => {
    setIsAuthenticated(false)
    localStorage.removeItem('admin-session')
  }, [])

  const updateUserBalance = useCallback((userId: string, newBalance: number) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, balance: newBalance } : user
    ))
  }, [])

  const addBalance = useCallback((userId: string, amount: number) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, balance: user.balance + amount } : user
    ))
  }, [])

  const deductBalance = useCallback((userId: string, amount: number) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, balance: Math.max(0, user.balance - amount) } : user
    ))
  }, [])

  useEffect(() => {
    const session = localStorage.getItem('admin-session')
    if (session === 'true') {
      setIsAuthenticated(true)
    }
  }, [])

  return (
    <AdminContext.Provider value={{
      isAuthenticated,
      adminRegistered,
      adminUsername: adminUsername || null,
      login,
      logout,
      register,
      gameActivities,
      users,
      updateUserBalance,
      addBalance,
      deductBalance
    }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider')
  }
  return context
}
