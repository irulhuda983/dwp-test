import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Bell, CreditCard, Shield, LogOut, ChevronRight, Save, Plus, Smartphone, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import api from '@/api/axios'

const schema = z.object({
  name:  z.string().min(2, 'Nama minimal 2 karakter'),
  phone: z.string().min(9, 'Nomor HP minimal 9 digit'),
  email: z.string().email('Format email tidak valid'),
})

type ProfileForm = z.infer<typeof schema>

function rp(n: number) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID')
}

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('')
}

function FieldBox({ children, hasError }: { children: React.ReactNode; hasError?: boolean }) {
  return (
    <div className={cn(
      'flex items-center gap-2 h-[46px] px-[14px] bg-[var(--card)]',
      'rounded-[var(--r-md)] transition-[border-color,box-shadow] duration-150',
      'focus-within:border-[var(--brand)] focus-within:[box-shadow:0_0_0_3px_rgba(94,115,255,.35)]',
      hasError
        ? 'border-[1.5px] border-[var(--danger)]'
        : 'border-[1.5px] border-[var(--border)]',
    )}>
      {children}
    </div>
  )
}

export default function AkunPage() {
  const navigate = useNavigate()
  const { customer, logout, updateCustomer } = useAuth()

  const form = useForm<ProfileForm>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', email: '' },
  })

  useEffect(() => {
    if (customer) {
      form.reset({ name: customer.name, phone: customer.phone, email: customer.email })
    }
  }, [customer, form])

  const onSubmit = async (values: ProfileForm) => {
    try {
      await api.patch(`/customers/${customer!.id}`, values)
      await updateCustomer(values)
      toast.success('Profil berhasil diperbarui')
    } catch {
      toast.error('Gagal memperbarui profil. Coba lagi.')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('Sampai jumpa!')
  }

  if (!customer) return null

  const memberBadge = customer.memberType === 'gold'
    ? 'bg-[var(--lime-100)] text-[var(--lime-600)]'
    : 'bg-[var(--ink-100)] text-[var(--ink-600)]'
  const memberLabel = customer.memberType === 'gold'
    ? '⭐ Member Emas'
    : customer.memberType === 'silver'
      ? 'Member Silver'
      : 'Member Regular'

  const SETTINGS = [
    { Icon: Bell,       label: 'Notifikasi',        right: 'Aktif' },
    { Icon: CreditCard, label: 'Metode pembayaran',  right: '3 tersimpan' },
    { Icon: Shield,     label: 'Keamanan akun',      right: '' },
  ]

  return (
    <div className="grid grid-cols-[1fr_1.3fr] gap-[22px] items-start">
      {/* Left: Profile card */}
      <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] p-8 text-center">
        {/* Avatar */}
        <div className="w-[84px] h-[84px] rounded-full grid place-items-center mx-auto mb-3 text-[32px] font-bold bg-[hsl(210_70%_92%)] text-[hsl(210_55%_38%)]">
          {getInitials(customer.name)}
        </div>

        <h3 className="text-[20px] font-extrabold">{customer.name}</h3>
        <div className="text-[var(--text-muted)] font-mono text-[14px] mt-0.5">
          {customer.phone}
        </div>

        <span className={cn(
          'inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full text-[11px] font-bold tracking-[.04em] uppercase mt-2',
          memberBadge,
        )}>
          {memberLabel}
        </span>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mt-[22px]">
          {[
            { value: rp(customer.saldo), label: 'Saldo' },
            { value: String(customer.poin), label: 'Poin' },
          ].map(({ value, label }) => (
            <div key={label} className="bg-[var(--ink-100)] rounded-[var(--r-md)] p-3">
              <b className="block text-[18px] font-extrabold text-[var(--text-strong)] tabular-nums">{value}</b>
              <span className="text-[12px] text-[var(--text-muted)]">{label}</span>
            </div>
          ))}
        </div>

        {/* Isi Saldo */}
        <Button
          onClick={() => toast.info('Fitur segera hadir')}
          className="w-full mt-4 h-11 rounded-[var(--r-md)] text-[15px] font-semibold shadow-[var(--sh-brand)] gap-[9px]"
        >
          <Plus size={18} />
          Isi Saldo
        </Button>
      </div>

      {/* Right: Data + Settings */}
      <div className="flex flex-col gap-[22px]">
        {/* Data Diri */}
        <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] p-6">
          <h4 className="text-[13px] uppercase tracking-[.06em] text-[var(--text-subtle)] font-bold mb-[14px]">
            Data Diri
          </h4>

          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-[14px]">
            {/* Nama */}
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-semibold text-[var(--text-body)]">Nama lengkap</label>
              <FieldBox hasError={!!form.formState.errors.name}>
                <Input
                  {...form.register('name')}
                  className="border-0 shadow-none h-auto p-0 text-[var(--text-strong)] text-[15px] bg-transparent focus-visible:ring-0"
                />
              </FieldBox>
              {form.formState.errors.name && (
                <span className="text-[12px] text-[var(--danger)]">{form.formState.errors.name.message}</span>
              )}
            </div>

            {/* HP + Email */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-[6px]">
                <label className="text-[13px] font-semibold text-[var(--text-body)]">Nomor HP</label>
                <FieldBox hasError={!!form.formState.errors.phone}>
                  <Smartphone size={18} className="text-[var(--text-subtle)] shrink-0" />
                  <Input
                    {...form.register('phone')}
                    className="border-0 shadow-none h-auto p-0 text-[var(--text-strong)] text-[15px] bg-transparent focus-visible:ring-0"
                  />
                </FieldBox>
                {form.formState.errors.phone && (
                  <span className="text-[12px] text-[var(--danger)]">{form.formState.errors.phone.message}</span>
                )}
              </div>
              <div className="flex flex-col gap-[6px]">
                <label className="text-[13px] font-semibold text-[var(--text-body)]">Email</label>
                <FieldBox hasError={!!form.formState.errors.email}>
                  <Mail size={18} className="text-[var(--text-subtle)] shrink-0" />
                  <Input
                    {...form.register('email')}
                    type="email"
                    className="border-0 shadow-none h-auto p-0 text-[var(--text-strong)] text-[15px] bg-transparent focus-visible:ring-0"
                  />
                </FieldBox>
                {form.formState.errors.email && (
                  <span className="text-[12px] text-[var(--danger)]">{form.formState.errors.email.message}</span>
                )}
              </div>
            </div>

            <Button
              type="submit"
              variant="outline"
              disabled={form.formState.isSubmitting}
              className="self-start h-11 px-5 rounded-[var(--r-md)] border-[var(--border)] text-[var(--text-strong)] text-[15px] font-semibold gap-2 disabled:opacity-60"
            >
              <Save size={16} />
              {form.formState.isSubmitting ? 'Menyimpan...' : 'Simpan perubahan'}
            </Button>
          </form>
        </div>

        {/* Settings list */}
        <div className="bg-[var(--card)] border border-[var(--border-subtle)] rounded-[var(--r-lg)] shadow-[var(--sh-sm)] px-6 py-2">
          {SETTINGS.map(({ Icon, label, right }) => (
            <button
              key={label}
              className="w-full flex items-center gap-[14px] py-[14px] px-0.5 bg-transparent border-0 border-b border-[var(--border-subtle)] text-left font-[inherit] cursor-pointer"
            >
              <span className="w-[38px] h-[38px] rounded-[11px] bg-[var(--ink-100)] text-[var(--ink-600)] grid place-items-center shrink-0">
                <Icon size={19} />
              </span>
              <span className="flex-1 font-semibold text-[14.5px] text-[var(--text-strong)]">{label}</span>
              {right && (
                <span className="text-[13.5px] text-[var(--text-muted)]">{right}</span>
              )}
              <ChevronRight size={18} className="text-[var(--text-subtle)] shrink-0" />
            </button>
          ))}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-[14px] py-[14px] px-0.5 bg-transparent border-0 text-left font-[inherit] cursor-pointer"
          >
            <span className="w-[38px] h-[38px] rounded-[11px] bg-[var(--danger-soft)] text-[var(--danger)] grid place-items-center shrink-0">
              <LogOut size={19} />
            </span>
            <span className="flex-1 font-semibold text-[14.5px] text-[var(--danger)]">Keluar</span>
            <ChevronRight size={18} className="text-[var(--danger)] shrink-0" />
          </button>
        </div>
      </div>
    </div>
  )
}
