import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Wallet, Smartphone, Building2, QrCode, Check, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useMyTransactions } from '@/hooks/useMyTransactions'
import type { InternetPackage } from '@/types'
import dayjs from 'dayjs'

function rp(n: number) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID')
}

const PAYMENT_METHODS = [
  { id: 'saldo', label: 'Saldo Paketin', icon: Wallet },
  { id: 'gopay', label: 'GoPay', note: 'Terhubung', icon: Smartphone },
  { id: 'va', label: 'Virtual Account BCA', note: 'Transfer bank', icon: Building2 },
  { id: 'qris', label: 'QRIS', note: 'Semua e-wallet', icon: QrCode },
] as const

type PayMethodId = typeof PAYMENT_METHODS[number]['id']
type Step = 'review' | 'processing' | 'success'

interface CheckoutSheetProps {
  pkg: InternetPackage | null
  open: boolean
  onClose: () => void
}

export function CheckoutSheet({ pkg, open, onClose }: CheckoutSheetProps) {
  const navigate = useNavigate()
  const { customer, updateCustomer } = useAuth()
  const { createTransaction } = useMyTransactions(customer?.id)

  const [step, setStep] = useState<Step>('review')
  const [selectedMethod, setSelectedMethod] = useState<PayMethodId>('saldo')
  const [successTrxId, setSuccessTrxId] = useState('')
  const [successMethod, setSuccessMethod] = useState('')
  const [successTotal, setSuccessTotal] = useState(0)

  // Lock body scroll while sheet is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open || !pkg || !customer) return null

  const FEE = 1000
  const total = pkg.price + FEE
  const validity = pkg.validDays === 1 ? '1 hari' : `${pkg.validDays} hari`

  const handlePay = async () => {
    setStep('processing')
    const methodLabel = PAYMENT_METHODS.find(m => m.id === selectedMethod)?.label ?? selectedMethod
    try {
      const trx = await createTransaction({
        customerId: customer.id,
        packageId: pkg.id,
        packageName: pkg.name,
        quota: pkg.quota,
        quotaUnit: pkg.quotaUnit,
        price: pkg.price,
        paymentMethod: methodLabel,
        status: 'success',
      })
      const expiryDate = dayjs().add(pkg.validDays, 'day').toISOString()
      const updates: Parameters<typeof updateCustomer>[0] = {
        activePackage: { packageId: pkg.id, name: pkg.name, quota: pkg.quota, quotaUsed: 0, quotaUnit: pkg.quotaUnit, expiryDate },
      }
      if (selectedMethod === 'saldo') updates.saldo = customer.saldo - pkg.price
      await updateCustomer(updates)
      setSuccessTrxId(trx.id)
      setSuccessMethod(methodLabel)
      setSuccessTotal(total)
      setStep('success')
    } catch {
      setStep('review')
    }
  }

  const handleFinish = () => { onClose(); navigate('/riwayat') }

  return (
    <>
      {/* Scrim */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-[rgba(14,18,38,.45)] backdrop-blur-[2px]"
      />

      {/* Sheet */}
      <aside className="sheet-animate fixed top-0 right-0 z-[51] w-[min(440px,100%)] h-full bg-[var(--page)] shadow-[var(--sh-xl)] flex flex-col">
        {/* Head */}
        <div className="flex items-center justify-between px-[22px] py-[18px] bg-[var(--card)] border-b border-[var(--border-subtle)]">
          <h3 className="text-[17px] font-extrabold">
            {step === 'success' ? 'Pembayaran Berhasil' : 'Konfirmasi Pembelian'}
          </h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-[34px] w-[34px] rounded-[10px] bg-[var(--ink-100)] hover:bg-[var(--ink-200)]"
          >
            <X size={16} />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-[22px]">
          {step === 'success' ? (
            <SuccessBody pkg={pkg} trxId={successTrxId} method={successMethod} total={successTotal} />
          ) : (
            <ReviewBody
              pkg={pkg}
              customer={customer}
              validity={validity}
              selectedMethod={selectedMethod}
              onSelectMethod={setSelectedMethod}
              FEE={FEE}
              total={total}
            />
          )}
        </div>

        {/* Foot */}
        <div className="px-[22px] py-4 bg-[var(--card)] border-t border-[var(--border-subtle)]">
          {step === 'success' ? (
            <Button
              onClick={handleFinish}
              className="w-full h-[54px] rounded-[var(--r-lg)] text-[17px] font-semibold shadow-[var(--sh-brand)]"
            >
              <Check size={18} />
              Selesai
            </Button>
          ) : step === 'processing' ? (
            <Button
              disabled
              className="w-full h-[54px] rounded-[var(--r-lg)] text-[17px] font-semibold opacity-60"
            >
              Memproses pembayaran…
            </Button>
          ) : (
            <Button
              onClick={handlePay}
              className="w-full h-[54px] rounded-[var(--r-lg)] text-[17px] font-semibold shadow-[var(--sh-brand)]"
            >
              <CreditCard size={18} />
              Bayar {rp(total)}
            </Button>
          )}
        </div>
      </aside>
    </>
  )
}

interface ReviewBodyProps {
  pkg: InternetPackage
  customer: { phone: string; saldo: number }
  validity: string
  selectedMethod: PayMethodId
  onSelectMethod: (id: PayMethodId) => void
  FEE: number
  total: number
}

function ReviewBody({ pkg, customer, validity, selectedMethod, onSelectMethod, FEE, total }: ReviewBodyProps) {
  const saldoNote = rp(customer.saldo)

  return (
    <>
      {/* Package summary */}
      <div className="[background:var(--grad-brand)] rounded-[var(--r-md)] p-[18px_20px] text-white mb-5">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-[13px] text-white/80">{pkg.name}</div>
            <b className="block text-[28px] font-extrabold tracking-[-0.02em] tabular-nums">
              {pkg.quota} {pkg.quotaUnit}
            </b>
            <div className="text-[13px] text-white/80">Berlaku {validity}</div>
          </div>
          {pkg.badge && (
            <span className="inline-flex px-[10px] py-[3px] rounded-full text-[11px] font-bold tracking-[.04em] uppercase bg-white/20 text-white">
              {pkg.badge}
            </span>
          )}
        </div>
      </div>

      {/* Phone */}
      <label className="text-[13px] font-semibold text-[var(--text-body)]">Nomor tujuan</label>
      <div className="flex items-center gap-2 h-12 px-[14px] bg-[var(--card)] border border-[var(--border)] rounded-[var(--r-md)] mt-[6px] mb-5">
        <Smartphone size={18} className="text-[var(--text-subtle)] shrink-0" />
        <Input
          readOnly
          value={customer.phone.replace(/(\d{4})(\d{4})(\d+)/, '$1 $2 $3')}
          className="border-0 shadow-none h-auto p-0 font-mono font-semibold text-[var(--text-strong)] bg-transparent focus-visible:ring-0"
        />
        <span className="shrink-0 px-[10px] py-[3px] rounded-full text-[11px] font-bold tracking-[.04em] uppercase bg-[var(--blue-50)] text-[var(--blue-700)]">
          Nomor saya
        </span>
      </div>

      {/* Payment methods */}
      <p className="text-[13px] font-semibold mb-[10px]">Metode pembayaran</p>
      {PAYMENT_METHODS.map(m => {
        const isActive = m.id === selectedMethod
        const note = m.id === 'saldo' ? saldoNote : ('note' in m ? m.note : undefined)
        const Icon = m.icon
        return (
          <button
            key={m.id}
            onClick={() => onSelectMethod(m.id)}
            className={cn(
              'flex items-center gap-[13px] w-full p-[13px_15px]',
              'rounded-[var(--r-md)] text-left mb-[10px] font-[inherit] cursor-pointer',
              'transition-colors duration-150',
              isActive
                ? 'bg-[var(--blue-50)] border-[1.5px] border-[var(--brand)]'
                : 'bg-[var(--card)] border border-[var(--border)] hover:border-[var(--ink-300)]',
            )}
          >
            <span className={cn(
              'w-[38px] h-[38px] rounded-[10px] grid place-items-center shrink-0',
              isActive ? 'bg-[var(--brand)] text-white' : 'bg-[var(--ink-100)] text-[var(--ink-600)]',
            )}>
              <Icon size={18} />
            </span>
            <div className="flex-1">
              <b className="block text-[14px] text-[var(--text-strong)]">{m.label}</b>
              {note && <small className="text-[12px] text-[var(--text-muted)]">{note}</small>}
            </div>
            <span className={cn(
              'w-5 h-5 rounded-full border-2 grid place-items-center shrink-0',
              isActive ? 'border-[var(--brand)]' : 'border-[var(--border)]',
            )}>
              {isActive && <span className="w-[10px] h-[10px] rounded-full bg-[var(--brand)] block" />}
            </span>
          </button>
        )
      })}

      {/* Breakdown */}
      <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-md)] p-[16px_18px] mt-[22px]">
        {[
          { label: 'Harga paket', value: rp(pkg.price), color: 'text-[var(--text-body)]' },
          ...(pkg.originalPrice ? [{ label: 'Diskon', value: `-${rp(pkg.originalPrice - pkg.price)}`, color: 'text-[var(--success)]' }] : []),
          { label: 'Biaya layanan', value: rp(FEE), color: 'text-[var(--text-body)]' },
        ].map(row => (
          <div key={row.label} className="flex justify-between gap-4 text-[13.5px] py-1 text-[var(--text-muted)]">
            <span>{row.label}</span>
            <span className={cn('font-semibold tabular-nums', row.color)}>{row.value}</span>
          </div>
        ))}
        <Separator className="my-3 bg-[var(--border-subtle)]" />
        <div className="flex justify-between items-center">
          <b className="text-[var(--text-strong)]">Total bayar</b>
          <b className="text-[24px] tracking-[-0.03em] tabular-nums">{rp(total)}</b>
        </div>
      </div>
    </>
  )
}

interface SuccessBodyProps {
  pkg: InternetPackage
  trxId: string
  method: string
  total: number
}

function SuccessBody({ pkg, trxId, method, total }: SuccessBodyProps) {
  return (
    <div className="text-center pt-4">
      <div className="success-pop w-[84px] h-[84px] rounded-full bg-[var(--success-soft)] text-[var(--success)] grid place-items-center mx-auto">
        <Check size={44} strokeWidth={3} />
      </div>
      <h3 className="text-[22px] mt-[18px]">Yes, berhasil! 🎉</h3>
      <p className="text-[var(--text-muted)] text-[14px] mt-[6px]">
        Paket <b className="text-[var(--text-body)]">{pkg.name} {pkg.quota} {pkg.quotaUnit}</b> sudah aktif di nomor kamu.
      </p>
      <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-md)] p-[16px_18px] mt-6 text-left">
        {[
          { label: 'ID Transaksi', value: trxId, mono: true },
          { label: 'Metode', value: method },
          { label: 'Total dibayar', value: rp(total), mono: true },
          { label: 'Status', value: 'Berhasil', success: true },
        ].map(row => (
          <div key={row.label} className="flex justify-between gap-4 text-[13.5px] py-1 text-[var(--text-muted)]">
            <span>{row.label}</span>
            <span className={cn(
              'font-semibold tabular-nums whitespace-nowrap',
              row.mono && 'font-mono',
              row.success ? 'text-[var(--success)]' : 'text-[var(--text-body)]',
            )}>
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
