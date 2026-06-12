import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { BadgeTone, InternetPackage } from '@/types'

function rp(n: number) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID')
}

const BADGE_CLS: Record<BadgeTone, string> = {
  brand:   'bg-[var(--blue-50)] text-[var(--blue-700)]',
  accent:  'bg-[var(--lime-100)] text-[var(--lime-600)]',
  promo:   'bg-[var(--coral-100)] text-[var(--coral-600)]',
  neutral: 'bg-[var(--ink-100)] text-[var(--ink-600)]',
  success: 'bg-[var(--success-soft)] text-[var(--success-ink)]',
  warning: 'bg-[var(--warning-soft)] text-[var(--warning-ink)]',
}

interface PackageCardProps {
  pkg: InternetPackage
  onBuy: (pkg: InternetPackage) => void
}

export function PackageCard({ pkg, onBuy }: PackageCardProps) {
  const validity = pkg.validDays === 1 ? '1 hari' : `${pkg.validDays} hari`

  return (
    <article className={cn(
      'bg-[var(--card)] rounded-[var(--r-lg)] overflow-hidden shadow-[var(--sh-sm)]',
      'transition-[transform,box-shadow] duration-[220ms] ease-[var(--spring)]',
      'hover:-translate-y-1 hover:shadow-[var(--sh-lg)]',
      pkg.featured
        ? 'border-[1.5px] border-[var(--brand)]'
        : 'border border-[var(--border-subtle)]',
    )}>
      {/* Head */}
      <div className={cn(
        'h-[88px] p-[14px_18px] flex flex-col justify-between',
        pkg.featured ? '[background:var(--grad-signal)]' : '[background:var(--grad-brand)]',
      )}>
        <div className="flex justify-between items-start">
          <span className="text-[13px] font-bold text-white/85">
            Paketin · 4G/5G
          </span>
          {pkg.badge && pkg.tone && (
            <span className={cn(
              'inline-flex items-center px-[10px] py-[3px] rounded-full',
              'text-[11px] font-bold tracking-[.04em] uppercase whitespace-nowrap',
              BADGE_CLS[pkg.tone],
            )}>
              {pkg.badge}
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-[6px]">
          <b className="text-[30px] font-extrabold text-white tracking-[-0.03em] whitespace-nowrap tabular-nums">
            {pkg.quota} {pkg.quotaUnit}
          </b>
          <span className="text-white/80 text-[13px] font-semibold">kuota</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-[16px_18px_18px]">
        <div className="text-[18px] font-bold text-[var(--text-strong)] tracking-[-0.02em]">
          {pkg.name}
        </div>
        <div className="text-[13px] text-[var(--text-muted)] mt-[3px]">
          Berlaku {validity}
        </div>
        <div className="inline-flex items-baseline gap-2 mt-[14px]">
          <b className="text-[24px] font-extrabold tracking-[-0.03em] text-[var(--text-strong)] tabular-nums">
            {rp(pkg.price)}
          </b>
          {pkg.originalPrice && (
            <s className="text-[14px] font-medium text-[var(--text-subtle)] tabular-nums decoration-[var(--coral-400)]">
              {rp(pkg.originalPrice)}
            </s>
          )}
        </div>
        <Button
          onClick={() => onBuy(pkg)}
          variant={pkg.featured ? 'default' : 'outline'}
          className={cn(
            'w-full mt-[14px] h-11 rounded-[var(--r-md)] text-[15px] font-semibold tracking-[-0.01em]',
            pkg.featured && 'shadow-[var(--sh-brand)]',
          )}
        >
          Beli Sekarang
        </Button>
      </div>
    </article>
  )
}
