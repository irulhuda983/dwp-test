import { cn } from '@/lib/utils'

export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className="shrink-0">
      <defs>
        <linearGradient id="pkm" x1="8" y1="6" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5E73FF" />
          <stop offset="1" stopColor="#21339E" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="17" fill="url(#pkm)" />
      <g stroke="#fff" strokeWidth="4.2" strokeLinecap="round" fill="none">
        <path d="M29 45 A10 10 0 0 0 19 35" />
        <path d="M37 45 A18 18 0 0 0 19 27" />
        <path d="M45 45 A26 26 0 0 0 19 19" />
      </g>
      <circle cx="19" cy="45" r="4.3" fill="#C8F23C" />
    </svg>
  )
}

export function Logo({ size = 30, white = false }: { size?: number; white?: boolean }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-[11px] font-extrabold tracking-[-0.04em] text-[23px]',
      white ? 'text-white' : 'text-[var(--ink-900)]',
    )}>
      <LogoMark size={size} />
      <span>
        paket
        <span className={white ? 'text-[var(--lime-300)]' : 'text-[var(--brand)]'}>in</span>
      </span>
    </span>
  )
}
