import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wallet, PackageCheck, Star, Wifi, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useMyTransactions } from '@/hooks/useMyTransactions'
import { usePackages } from '@/hooks/usePackages'
import { CheckoutSheet } from '@/components/CheckoutSheet'
import type { TransactionStatus, InternetPackage } from '@/types'

type FilterTab = 'semua' | TransactionStatus
const TABS: { key: FilterTab; label: string }[] = [
  { key: 'semua',   label: 'Semua' },
  { key: 'success', label: 'Berhasil' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'failed',  label: 'Gagal' },
]

const STATUS: Record<TransactionStatus, { badge: string; label: string }> = {
  success: { badge: 'bg-[var(--success-soft)] text-[var(--success-ink)]', label: 'Berhasil' },
  pending: { badge: 'bg-[var(--warning-soft)] text-[var(--warning-ink)]', label: 'Menunggu' },
  failed:  { badge: 'bg-[var(--danger-soft)] text-[var(--danger)]',       label: 'Gagal' },
}

function rp(n: number) { return 'Rp' + Math.round(n).toLocaleString('id-ID') }
const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des']
function fmtDate(iso: string) {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

export default function RiwayatPage() {
  const navigate = useNavigate()
  const { customer } = useAuth()
  const { transactions, loading } = useMyTransactions(customer?.id)
  const { packages } = usePackages()
  const [activeTab, setActiveTab] = useState<FilterTab>('semua')
  const [checkoutPkg, setCheckoutPkg] = useState<InternetPackage | null>(null)
  const [sheetKey, setSheetKey] = useState(0)

  const now = new Date()
  const thisMonthOk = transactions.filter(tx => {
    const d = new Date(tx.createdAt)
    return tx.status === 'success' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const totalBelanja = thisMonthOk.reduce((s, tx) => s + tx.price, 0)
  const totalBerhasil = transactions.filter(tx => tx.status === 'success').length
  const filtered = activeTab === 'semua' ? transactions : transactions.filter(tx => tx.status === activeTab)

  const handleBuyAgain = (pkgName: string) => {
    const found = packages.find(p => p.name === pkgName)
    if (found) { setCheckoutPkg(found); setSheetKey(k => k + 1) }
  }

  return (
    <>
      <h2 className="text-[24px]">Riwayat Transaksi</h2>
      <p className="text-[var(--text-muted)] text-[14px] mt-0.5 mb-5">
        Semua pembelian paket di akun kamu
      </p>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-[14px] mb-5">
        {[
          { Icon: Wallet,       bg: 'bg-[var(--blue-50)]',     color: 'text-[var(--brand)]',    label: 'Belanja bulan ini',     value: rp(totalBelanja) },
          { Icon: PackageCheck, bg: 'bg-[var(--success-soft)]',color: 'text-[var(--success)]',  label: 'Transaksi berhasil',    value: String(totalBerhasil) },
          { Icon: Star,         bg: 'bg-[var(--coral-100)]',   color: 'text-[var(--coral-500)]',label: 'Poin terkumpul',        value: (customer?.poin ?? 0).toLocaleString('id-ID') },
        ].map(({ Icon, bg, color, label, value }) => (
          <div key={label} className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] p-4 flex items-center gap-[14px]">
            <span className={cn('w-11 h-11 rounded-[13px] grid place-items-center shrink-0', bg, color)}>
              <Icon size={22} />
            </span>
            <div>
              <div className="whitespace-nowrap text-[12.5px] text-[var(--text-muted)]">{label}</div>
              <div className="text-[20px] font-extrabold text-[var(--text-strong)] tracking-[-0.02em] tabular-nums">{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 flex-wrap mb-5">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              'inline-flex items-center h-[38px] px-4 rounded-full text-[13px] font-semibold cursor-pointer font-[inherit] transition-colors duration-150',
              activeTab === key
                ? 'bg-[var(--ink-900)] text-white border-[1.5px] border-[var(--ink-900)]'
                : 'bg-[var(--card)] text-[var(--text-body)] border border-[var(--border)] hover:border-[var(--ink-300)]',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] px-[18px] py-[6px]">
          {[1,2,3].map(i => (
            <div key={i} className="flex items-center gap-[14px] py-4 border-b border-[var(--border-subtle)]">
              <div className="w-11 h-11 rounded-[13px] bg-[var(--ink-100)] shrink-0 animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-36 bg-[var(--ink-100)] rounded animate-pulse" />
                <div className="h-2.5 w-48 bg-[var(--ink-100)] rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] py-16 px-6 flex flex-col items-center text-center">
          <Wifi size={40} className="text-[var(--ink-300)] mb-3" />
          <p className="font-semibold text-[var(--text-muted)]">Belum ada transaksi</p>
          <p className="text-[13px] text-[var(--text-subtle)] mt-1">Yuk mulai beli paket internet favoritmu</p>
          <Button onClick={() => navigate('/beli-paket')} className="mt-4 h-11 rounded-full shadow-[var(--sh-brand)]">
            Mulai Beli Paket
          </Button>
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] px-[18px] py-[6px]">
          {filtered.map((tx, i) => {
            const s = STATUS[tx.status]
            return (
              <div key={tx.id} className={cn('flex items-center gap-[14px] py-4', i < filtered.length - 1 && 'border-b border-[var(--border-subtle)]')}>
                <span className="w-11 h-11 rounded-[13px] bg-[var(--blue-50)] text-[var(--brand)] grid place-items-center shrink-0">
                  <Wifi size={18} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[15px] text-[var(--text-strong)] whitespace-nowrap">{tx.packageName}</span>
                    <span className="px-[10px] py-[3px] rounded-full text-[11px] font-bold tracking-[.04em] uppercase bg-[var(--ink-100)] text-[var(--ink-600)] whitespace-nowrap">
                      {tx.quota} {tx.quotaUnit}
                    </span>
                  </div>
                  <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                    <span className="font-mono">{tx.id}</span>
                    {' · '}{fmtDate(tx.createdAt)}{' · '}{tx.paymentMethod}
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-[6px] shrink-0">
                  <span className="font-extrabold text-[15px] text-[var(--text-strong)] tabular-nums">{rp(tx.price)}</span>
                  <span className={cn('inline-flex items-center gap-[5px] px-[10px] py-[3px] rounded-full text-[11px] font-bold tracking-[.04em]', s.badge)}>
                    <span className="w-[5px] h-[5px] rounded-full bg-current" />
                    {s.label}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBuyAgain(tx.packageName)}
                  className="h-9 rounded-[var(--r-sm)] border-[var(--border)] text-[var(--text-body)] gap-[6px] shrink-0 whitespace-nowrap"
                >
                  <RotateCw size={13} />
                  Beli lagi
                </Button>
              </div>
            )
          })}
        </div>
      )}

      <CheckoutSheet key={sheetKey} pkg={checkoutPkg} open={!!checkoutPkg} onClose={() => setCheckoutPkg(null)} />
    </>
  )
}
