import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import api from '@/api/axios'
import type { Customer, AuthContextValue } from '@/types'

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(() => {
    const stored = localStorage.getItem('paketin_customer')
    return stored ? (JSON.parse(stored) as Customer) : null
  })

  const login = useCallback(async (phone: string, password: string): Promise<boolean> => {
    // json-server v1 strips leading zeros from numeric-looking fields, so filter client-side
    const { data } = await api.get<Customer[]>('/customers')
    const found = data.find(c => c.phone === phone && c.password === password)
    if (found) {
      setCustomer(found)
      localStorage.setItem('paketin_customer', JSON.stringify(found))
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    setCustomer(null)
    localStorage.removeItem('paketin_customer')
  }, [])

  const updateCustomer = useCallback(async (data: Partial<Customer>) => {
    setCustomer(prev => {
      if (!prev) return null
      const updated = { ...prev, ...data }
      localStorage.setItem('paketin_customer', JSON.stringify(updated))
      return updated
    })
  }, [])

  return (
    <AuthContext.Provider value={{ customer, login, logout, updateCustomer }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
