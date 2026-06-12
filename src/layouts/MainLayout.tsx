import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { Bell, Wallet, House, ShoppingBag, Receipt, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { Logo } from '@/components/Logo'

const NAV_ITEMS = [
  { path: '/beranda',    label: 'Beranda',    icon: House },
  { path: '/beli-paket', label: 'Beli Paket', icon: ShoppingBag },
  { path: '/riwayat',   label: 'Riwayat',    icon: Receipt },
  { path: '/akun',      label: 'Akun',       icon: User },
]

function rp(n: number) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID')
}

export default function CustomerLayout() {
  const { customer } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const initials = customer?.name
    ?.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() ?? 'U'

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 h-[68px] bg-white/85 backdrop-blur-[12px] border-b border-[var(--border-subtle)]">
        <div className="max-w-[1140px] mx-auto h-full px-6 flex items-center gap-6">
          {/* Logo */}
          <button
            onClick={() => navigate('/beranda')}
            className="bg-transparent border-0 p-0 cursor-pointer"
          >
            <Logo size={30} />
          </button>

          {/* Nav */}
          <nav className="flex gap-1 ml-3">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path
              return (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className={cn(
                    'flex items-center gap-2 px-[15px] py-2 rounded-full border-0',
                    'text-[14px] font-semibold cursor-pointer font-[inherit] transition-colors duration-150',
                    isActive
                      ? 'bg-[var(--ink-900)] text-white'
                      : 'bg-transparent text-[var(--text-body)] hover:bg-[var(--ink-100)]',
                  )}
                >
                  <Icon size={17} />
                  {label}
                </button>
              )
            })}
          </nav>

          {/* Right */}
          <div className="ml-auto flex items-center gap-[14px]">
            {/* Balance */}
            <span className="flex items-center gap-2 bg-[var(--lime-100)] text-[var(--lime-600)] px-[13px] py-[7px] rounded-full font-bold text-[13.5px] tabular-nums">
              <Wallet size={16} />
              {rp(customer?.saldo ?? 0)}
            </span>

            {/* Bell */}
            <button className="relative flex bg-transparent border-0 p-1 cursor-pointer text-[var(--text-body)]">
              <Bell size={20} />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--coral-400)] border-2 border-white" />
            </button>

            {/* Avatar */}
            <button
              onClick={() => navigate('/akun')}
              className="w-[38px] h-[38px] rounded-full grid place-items-center font-bold text-[13px] bg-[hsl(210_70%_92%)] text-[hsl(210_55%_38%)] border-2 border-white shadow-[var(--sh-sm)] cursor-pointer font-[inherit]"
            >
              {initials}
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-[1140px] w-full mx-auto px-6 py-7 pb-24">
        <Outlet />
      </main>
    </div>
  )
}
