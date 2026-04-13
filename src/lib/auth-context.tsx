'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

interface UserInfo {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'EDITOR' | 'VIEWER'
}

interface AuthContextType {
  user: UserInfo | null
  loading: boolean
  refresh: () => void
  isAdmin: boolean
  canEdit: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null, loading: true, refresh: () => {}, isAdmin: false, canEdit: false,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => { setUser(data?.user || null); setLoading(false) })
      .catch((err) => { console.error('Auth check failed:', err); setUser(null); setLoading(false) })
  }, [])

  useEffect(() => { refresh() }, [refresh])

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      refresh,
      isAdmin: user?.role === 'ADMIN',
      canEdit: user?.role === 'ADMIN' || user?.role === 'EDITOR',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
