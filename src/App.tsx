import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import CustomerLayout from '@/layouts/MainLayout'
import LoginPage from '@/pages/Login'
import Beranda from '@/pages/Beranda'
import BeliPaket from '@/pages/BeliPaket'
import Riwayat from '@/pages/Riwayat'
import Akun from '@/pages/Akun'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { customer } = useAuth()
  return customer ? <>{children}</> : <Navigate to="/login" replace />
}

function PublicRoute({ children }: { children: ReactNode }) {
  const { customer } = useAuth()
  return !customer ? <>{children}</> : <Navigate to="/beranda" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/" element={<ProtectedRoute><CustomerLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/beranda" replace />} />
            <Route path="beranda" element={<Beranda />} />
            <Route path="beli-paket" element={<BeliPaket />} />
            <Route path="riwayat" element={<Riwayat />} />
            <Route path="akun" element={<Akun />} />
          </Route>
          <Route path="*" element={<Navigate to="/beranda" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  )
}
