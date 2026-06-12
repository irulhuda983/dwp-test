import { useState, useMemo } from 'react'
import { Search, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { usePackages } from '@/hooks/usePackages'
import { PackageCard } from '@/components/PackageCard'
import { CheckoutSheet } from '@/components/CheckoutSheet'
import type { InternetPackage, PackageCategory } from '@/types'

type FilterCat = 'semua' | PackageCategory
const CATS: { value: FilterCat; label: string }[] = [
  { value: 'semua',    label: 'Semua' },
  { value: 'harian',  label: 'Harian' },
  { value: 'mingguan',label: 'Mingguan' },
  { value: 'bulanan', label: 'Bulanan' },
  { value: 'promo',   label: 'Promo' },
]

export default function BeliPaketPage() {
  const { packages, loading } = usePackages()
  const [activeCat, setActiveCat]     = useState<FilterCat>('semua')
  const [search, setSearch]           = useState('')
  const [checkoutPkg, setCheckoutPkg] = useState<InternetPackage | null>(null)
  const [sheetKey, setSheetKey]       = useState(0)

  const openCheckout = (pkg: InternetPackage) => {
    setCheckoutPkg(pkg)
    setSheetKey(k => k + 1)
  }

  const filtered = useMemo(() => packages.filter(p => {
    const catOk = activeCat === 'semua' || p.category === activeCat
    const q = search.trim().toLowerCase()
    return catOk && (!q || p.name.toLowerCase().includes(q) || String(p.quota).includes(q))
  }), [packages, activeCat, search])

  return (
    <>
      {/* Flash sale banner */}
      <div className="[background:var(--grad-promo)] rounded-[var(--r-xl)] p-[22px_26px] text-white shadow-[var(--sh-md)] mb-5">
        <span className="inline-flex px-[10px] py-[3px] rounded-full text-[11px] font-bold tracking-[.04em] uppercase bg-white/20 text-white mb-2">
          Flash Sale
        </span>
        <div className="text-[22px] font-extrabold tracking-[-0.02em]">
          Diskon s.d. 25% paket bulanan
        </div>
        <div className="text-[13.5px] text-white/85 mt-0.5">
          Berakhir dalam 04:21:09 · stok terbatas
        </div>
      </div>

      {/* Header row */}
      <div className="flex justify-between flex-wrap gap-4 mb-5 items-end">
        <div>
          <h2 className="text-[24px]">Pilih Paket Internet</h2>
          <p className="text-[var(--text-muted)] text-[14px] mt-0.5">
            {packages.length} paket tersedia untuk nomor kamu
          </p>
        </div>
        <div className="w-[260px] max-w-full">
          <div className="flex items-center gap-2 h-[46px] px-[14px] bg-[var(--card)] border border-[var(--border)] rounded-[var(--r-md)] focus-within:border-[var(--brand)] focus-within:[box-shadow:0_0_0_3px_rgba(94,115,255,.35)] transition-[border-color,box-shadow] duration-150">
            <Search size={18} className="text-[var(--text-subtle)] shrink-0" />
            <Input
              placeholder="Cari paket…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border-0 shadow-none h-auto p-0 text-[var(--text-strong)] text-[15px] bg-transparent focus-visible:ring-0"
            />
          </div>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex gap-[9px] flex-wrap mb-5">
        {CATS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setActiveCat(value)}
            className={cn(
              'inline-flex items-center h-[38px] px-4 rounded-full text-[13px] font-semibold cursor-pointer font-[inherit] transition-colors duration-150',
              activeCat === value
                ? 'bg-[var(--ink-900)] text-white border-[1.5px] border-[var(--ink-900)]'
                : 'bg-[var(--card)] text-[var(--text-body)] border border-[var(--border)] hover:border-[var(--ink-300)]',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Package grid */}
      {loading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[220px] rounded-[var(--r-lg)] bg-[var(--ink-100)] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-[var(--card)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] border border-[var(--border-subtle)] text-center">
          <ShoppingBag size={40} className="text-[var(--ink-300)] mb-3" />
          <p className="font-semibold text-[var(--text-muted)]">Paket tidak ditemukan</p>
          <p className="text-[13px] text-[var(--text-subtle)] mt-1">Coba ubah filter atau kata kunci pencarian</p>
          <Button
            variant="outline"
            onClick={() => { setSearch(''); setActiveCat('semua') }}
            className="mt-4 h-9 rounded-full border-[var(--border)] text-[var(--text-body)]"
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
          {filtered.map(pkg => (
            <PackageCard key={pkg.id} pkg={pkg} onBuy={openCheckout} />
          ))}
        </div>
      )}

      <CheckoutSheet key={sheetKey} pkg={checkoutPkg} open={!!checkoutPkg} onClose={() => setCheckoutPkg(null)} />
    </>
  )
}
