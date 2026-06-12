import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingBag, Receipt, PlusCircle, Ticket, Headphones, User, Wallet, Star, ArrowRight, Wifi } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { usePackages } from '@/hooks/usePackages'
import { useMyTransactions } from '@/hooks/useMyTransactions'
import { PackageCard } from '@/components/PackageCard'
import { CheckoutSheet } from '@/components/CheckoutSheet'
import type { InternetPackage, TransactionStatus } from '@/types'

function rp(n: number) { return 'Rp' + Math.round(n).toLocaleString('id-ID') }
const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des']
function fmtDate(iso: string) {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

const STATUS: Record<TransactionStatus, { cls: string; label: string }> = {
  success: { cls: 'bg-[var(--success-soft)] text-[var(--success-ink)]', label: 'Berhasil' },
  pending: { cls: 'bg-[var(--warning-soft)] text-[var(--warning-ink)]', label: 'Menunggu' },
  failed:  { cls: 'bg-[var(--danger-soft)] text-[var(--danger)]',       label: 'Gagal' },
}

const MENU_ITEMS = [
  { Icon: ShoppingBag, label: 'Beli Paket', route: '/beli-paket', bg: 'bg-[var(--blue-50)]',     color: 'text-[var(--brand)]' },
  { Icon: Receipt,     label: 'Riwayat',    route: '/riwayat',   bg: 'bg-[var(--lime-100)]',    color: 'text-[var(--lime-600)]' },
  { Icon: PlusCircle,  label: 'Isi Saldo',  route: '/beli-paket',bg: 'bg-[var(--success-soft)]',color: 'text-[var(--success)]' },
  { Icon: Ticket,      label: 'Voucher',    route: '/beli-paket',bg: 'bg-[var(--coral-100)]',   color: 'text-[var(--coral-500)]' },
  { Icon: Headphones,  label: 'Bantuan',    route: '/akun',      bg: 'bg-[#E1ECFF]',            color: 'text-[#2A6BE5]' },
  { Icon: User,        label: 'Profil',     route: '/akun',      bg: 'bg-[var(--ink-100)]',     color: 'text-[var(--ink-600)]' },
]

export default function BerandaPage() {
  const navigate = useNavigate()
  const { customer } = useAuth()
  const { packages, loading: pkgLoading } = usePackages()
  const { transactions, loading: txLoading } = useMyTransactions(customer?.id)
  const [checkoutPkg, setCheckoutPkg] = useState<InternetPackage | null>(null)
  const [sheetKey, setSheetKey] = useState(0)

  const openCheckout = (pkg: InternetPackage) => {
    setCheckoutPkg(pkg)
    setSheetKey(k => k + 1)
  }

  const ap = customer?.activePackage ?? null
  const quotaRemaining = ap ? ap.quota - ap.quotaUsed : 0
  const quotaPercent = ap ? Math.min(100, Math.round((quotaRemaining / ap.quota) * 100)) : 0
  const recPkgs = packages.filter(p => p.featured || p.badge).slice(0, 3)
  const recentTx = transactions.slice(0, 4)
  const memberLabel = customer?.memberType === 'gold' ? 'Member Emas' : customer?.memberType === 'silver' ? 'Member Silver' : 'Member Regular'

  return (
    <>
      {/* Hero */}
      <div className="grid grid-cols-[1.3fr_1fr] rounded-[var(--r-lg)] overflow-hidden shadow-[var(--sh-md)] mb-[22px]">
        {/* Left */}
        <div className="[background:var(--grad-signal)] p-[26px_28px] text-white relative">
          <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_100%_0,rgba(255,255,255,.16),transparent_55%)] pointer-events-none" />
          <div className="relative">
            <span className="inline-flex px-[10px] py-[3px] rounded-full text-[11px] font-bold tracking-[.04em] uppercase bg-white/20 text-white">
              Paket Aktif
            </span>
            {ap ? (
              <>
                <div className="text-[24px] font-extrabold tracking-[-0.02em] mt-3 mb-0.5">{ap.name}</div>
                <div className="text-[13px] text-white/80">
                  Berlaku sampai {new Date(ap.expiryDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
                <div className="flex justify-between text-[13px] text-white/85 mt-5 mb-[7px]">
                  <span>Sisa kuota</span>
                  <span className="font-bold tabular-nums">{quotaRemaining.toFixed(1)} / {ap.quota} {ap.quotaUnit}</span>
                </div>
                <div className="quota-bar"><span style={{ width: `${quotaPercent}%` }} /></div>
              </>
            ) : (
              <>
                <div className="text-[24px] font-extrabold tracking-[-0.02em] mt-3 mb-1">Belum ada paket</div>
                <div className="text-[13px] text-white/80">Yuk pilih paket internet favoritmu</div>
              </>
            )}
            <Button
              onClick={() => navigate('/beli-paket')}
              className="mt-5 h-11 rounded-[var(--r-md)] bg-[var(--lime-300)] text-[var(--ink-900)] shadow-[var(--sh-accent)] hover:bg-[var(--lime-400)] text-[15px] font-semibold gap-[9px]"
            >
              {ap ? '↻ Perpanjang Paket' : 'Beli Paket Sekarang'}
            </Button>
          </div>
        </div>

        {/* Right */}
        <div className="p-[26px_28px] flex flex-col justify-center gap-[18px] bg-[var(--card)]">
          <div className="flex items-center gap-[14px]">
            <span className="w-11 h-11 rounded-[13px] bg-[var(--lime-100)] text-[var(--lime-600)] grid place-items-center shrink-0">
              <Wallet size={22} />
            </span>
            <div>
              <div className="text-[12.5px] text-[var(--text-muted)]">Saldo Paketin</div>
              <div className="text-[20px] font-extrabold text-[var(--text-strong)] tracking-[-0.02em] tabular-nums">
                {rp(customer?.saldo ?? 0)}
              </div>
            </div>
          </div>
          <Separator className="bg-[var(--border-subtle)]" />
          <div className="flex items-center gap-[14px]">
            <span className="w-11 h-11 rounded-[13px] bg-[var(--coral-100)] text-[var(--coral-500)] grid place-items-center shrink-0">
              <Star size={22} />
            </span>
            <div>
              <div className="text-[12.5px] text-[var(--text-muted)]">{memberLabel}</div>
              <div className="text-[20px] font-extrabold text-[var(--text-strong)] tracking-[-0.02em] tabular-nums">
                {customer?.poin ?? 0}{' '}
                <span className="text-[13px] font-semibold text-[var(--text-muted)]">poin</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <h3 className="text-[16px] font-extrabold mb-3">Menu</h3>
      <div className="grid grid-cols-6 gap-3 mb-[22px]">
        {MENU_ITEMS.map(({ Icon, label, route, bg, color }) => (
          <button
            key={label}
            onClick={() => navigate(route)}
            className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] p-[16px_10px] flex flex-col items-center gap-[9px] shadow-[var(--sh-sm)] cursor-pointer font-[inherit] transition-transform duration-150 active:scale-95"
          >
            <span className={cn('w-[46px] h-[46px] rounded-[14px] grid place-items-center', bg, color)}>
              <Icon size={22} />
            </span>
            <span className="text-[12.5px] font-semibold text-[var(--text-body)] text-center">{label}</span>
          </button>
        ))}
      </div>

      {/* Home cols */}
      <div className="grid grid-cols-[1.6fr_1fr] gap-[22px] items-start">
        {/* Recommendations */}
        <div>
          <div className="flex justify-between items-baseline mb-3">
            <h3 className="text-[16px] font-extrabold">Rekomendasi buat kamu</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/beli-paket')} className="text-[var(--brand)] text-[13px] gap-[6px] h-9">
              Semua paket <ArrowRight size={14} />
            </Button>
          </div>
          {pkgLoading ? (
            <div className="grid grid-cols-3 gap-[14px]">
              {[1,2,3].map(i => <div key={i} className="h-[200px] rounded-[var(--r-lg)] bg-[var(--ink-100)] animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-[14px]">
              {recPkgs.map(pkg => <PackageCard key={pkg.id} pkg={pkg} onBuy={openCheckout} />)}
            </div>
          )}
        </div>

        {/* Recent transactions */}
        <div>
          <div className="flex justify-between items-baseline mb-3">
            <h3 className="text-[16px] font-extrabold">Transaksi terakhir</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/riwayat')} className="text-[var(--brand)] text-[13px] h-9">
              Lihat semua
            </Button>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] px-[18px] py-[6px]">
            {txLoading ? (
              [1,2,3].map(i => (
                <div key={i} className="flex items-center gap-3 py-3 border-b border-[var(--border-subtle)]">
                  <div className="w-[38px] h-[38px] rounded-[11px] bg-[var(--ink-100)] shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-24 bg-[var(--ink-100)] rounded animate-pulse" />
                    <div className="h-2.5 w-16 bg-[var(--ink-100)] rounded animate-pulse" />
                  </div>
                </div>
              ))
            ) : recentTx.length === 0 ? (
              <div className="py-6 text-center text-[14px] text-[var(--text-muted)]">Belum ada transaksi</div>
            ) : (
              recentTx.map((tx, i) => {
                const s = STATUS[tx.status]
                return (
                  <div key={tx.id} className={cn('flex items-center gap-3 py-3', i < recentTx.length - 1 && 'border-b border-[var(--border-subtle)]')}>
                    <span className="w-[38px] h-[38px] rounded-[11px] bg-[var(--blue-50)] text-[var(--brand)] grid place-items-center shrink-0">
                      <Wifi size={18} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold text-[var(--text-strong)] truncate">{tx.packageName}</div>
                      <div className="text-[12px] text-[var(--text-muted)]">{fmtDate(tx.createdAt)}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[14px] font-bold text-[var(--text-strong)] tabular-nums">{rp(tx.price)}</div>
                      <span className={cn('inline-flex items-center gap-1 mt-[3px] px-[8px] py-[2px] rounded-full text-[11px] font-bold tracking-[.03em]', s.cls)}>
                        <span className="w-[5px] h-[5px] rounded-full bg-current" />
                        {s.label}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      <CheckoutSheet key={sheetKey} pkg={checkoutPkg} open={!!checkoutPkg} onClose={() => setCheckoutPkg(null)} />
    </>
  )
}
