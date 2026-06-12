import { useState, useEffect } from 'react'
import api from '@/api/axios'
import type { InternetPackage } from '@/types'

export function usePackages() {
  const [packages, setPackages] = useState<InternetPackage[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    api.get<InternetPackage[]>('/packages').then(({ data }) => {
      if (!cancelled) { setPackages(data); setLoading(false) }
    })
    return () => { cancelled = true }
  }, [])

  return { packages, loading }
}
