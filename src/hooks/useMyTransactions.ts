import { useState, useEffect, useCallback } from 'react'
import api from '@/api/axios'
import type { Transaction } from '@/types'

export function useMyTransactions(customerId: string | undefined) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(!!customerId)

  useEffect(() => {
    if (!customerId) return
    let cancelled = false
    api.get<Transaction[]>(`/transactions?customerId=${customerId}`).then(({ data }) => {
      if (!cancelled) {
        setTransactions([...data].reverse())
        setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [customerId])

  const createTransaction = useCallback(async (data: Omit<Transaction, 'id' | 'createdAt'>) => {
    const id = `TRX-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
    const newTrx: Transaction = { ...data, id, createdAt: new Date().toISOString() }
    await api.post('/transactions', newTrx)
    setTransactions(prev => [newTrx, ...prev])
    return newTrx
  }, [])

  return { transactions, loading, createTransaction }
}
