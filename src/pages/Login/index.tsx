import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Lock, Smartphone, Zap, ShieldCheck, ArrowRight, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { Logo } from '@/components/Logo'

const schema = z.object({
  phone:    z.string().min(9, 'Nomor HP minimal 9 digit'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
})
type FormValues = z.infer<typeof schema>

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

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: '', password: '' },
  })

  const onSubmit = async (values: FormValues) => {
    try {
      const ok = await login(values.phone, values.password)
      if (ok) {
        toast.success('Selamat datang kembali!')
        navigate('/beranda')
      } else {
        form.setError('password', { message: 'Nomor HP atau kata sandi salah' })
      }
    } catch {
      toast.error('Gagal terhubung ke server')
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-5 bg-[var(--page)]">
      <div className="w-[min(960px,100%)] grid grid-cols-[1.05fr_1fr] bg-[var(--card)] rounded-[var(--r-xl)] overflow-hidden shadow-[var(--sh-xl)] border border-[var(--border-subtle)]">

        {/* Left brand panel */}
        <div className="[background:var(--grad-signal)] p-[40px_38px] text-white relative flex flex-col justify-between min-h-[540px]">
          {/* Radial overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_100%_0,rgba(255,255,255,.18),transparent_60%)] pointer-events-none" />

          {/* Logo */}
          <div className="relative">
            <Logo size={30} white />
          </div>

          {/* Headline */}
          <div className="relative">
            <h1 className="text-white text-[34px] leading-[1.1] mb-[10px]">
              Beli kuota,<br />sat-set langsung aktif.
            </h1>
            <p className="text-white/80 text-[15px] leading-relaxed max-w-[320px]">
              Masuk ke akun kamu untuk kelola paket, cek sisa kuota, dan beli ulang dalam sekali ketuk.
            </p>
          </div>

          {/* Features */}
          <div className="relative">
            {[
              { Icon: Zap,         title: 'Aktif instan',       desc: 'Paket langsung jalan begitu pembayaran berhasil.' },
              { Icon: ShieldCheck, title: 'Aman & transparan', desc: 'Tanpa biaya tersembunyi, riwayat tercatat rapi.' },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="flex gap-[14px] items-start mt-[18px]">
                <span className="w-[42px] h-[42px] rounded-[12px] shrink-0 bg-white/15 text-[var(--lime-300)] grid place-items-center">
                  <Icon size={20} />
                </span>
                <div>
                  <b className="text-white text-[15px]">{title}</b>
                  <br />
                  <small className="text-white/75 text-[13px]">{desc}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right form panel */}
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="p-[44px_40px] flex flex-col justify-center"
        >
          <h2 className="text-[26px] mb-1">Masuk ke Paketin</h2>
          <p className="text-[var(--text-muted)] mb-[26px]">Selamat datang kembali! 👋</p>

          <div className="flex flex-col gap-4">
            {/* Phone */}
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-semibold text-[var(--text-body)]">Nomor HP</label>
              <FieldBox hasError={!!form.formState.errors.phone}>
                <Smartphone size={18} className="text-[var(--text-subtle)] shrink-0" />
                <Input
                  {...form.register('phone')}
                  inputMode="tel"
                  placeholder="0812 3456 7890"
                  className="border-0 shadow-none h-auto p-0 text-[var(--text-strong)] text-[15px] bg-transparent focus-visible:ring-0"
                />
              </FieldBox>
              {form.formState.errors.phone && (
                <span className="text-[12px] text-[var(--danger)]">{form.formState.errors.phone.message}</span>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-[6px]">
              <label className="text-[13px] font-semibold text-[var(--text-body)]">Kata sandi</label>
              <FieldBox hasError={!!form.formState.errors.password}>
                <Lock size={18} className="text-[var(--text-subtle)] shrink-0" />
                <Input
                  {...form.register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="border-0 shadow-none h-auto p-0 text-[var(--text-strong)] text-[15px] bg-transparent focus-visible:ring-0 flex-1"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="bg-transparent border-0 p-0 cursor-pointer text-[var(--text-subtle)] flex"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </FieldBox>
              {form.formState.errors.password && (
                <span className="text-[12px] text-[var(--danger)]">{form.formState.errors.password.message}</span>
              )}
            </div>

            {/* Remember + Forgot */}
            <div className="flex justify-between items-center text-[13px]">
              <label className="flex items-center gap-[7px] cursor-pointer text-[var(--text-muted)]">
                <input type="checkbox" defaultChecked className="accent-[var(--brand)]" />
                Ingat saya
              </label>
              <Link to="#" className="text-[var(--blue-600)] font-semibold no-underline">
                Lupa sandi?
              </Link>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="h-[54px] rounded-[var(--r-lg)] text-[17px] font-semibold shadow-[var(--sh-brand)] gap-[9px]"
            >
              {form.formState.isSubmitting ? 'Memproses...' : <><span>Masuk</span> <ArrowRight size={18} /></>}
            </Button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-[22px] text-[var(--text-subtle)] text-[12px]">
            <div className="flex-1 h-px bg-[var(--border)]" />
            atau
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>

          {/* OTP */}
          <Button
            type="button"
            variant="outline"
            className="h-[54px] rounded-[var(--r-lg)] text-[17px] font-semibold border-[var(--border)] text-[var(--text-strong)] gap-[9px]"
          >
            <MessageSquare size={18} />
            Masuk dengan Kode OTP
          </Button>

          <p className="text-[var(--text-muted)] text-center text-[13px] mt-[22px]">
            Belum punya akun?{' '}
            <Link to="#" className="text-[var(--blue-600)] font-semibold no-underline">
              Daftar gratis
            </Link>
          </p>

          {/* Demo hint */}
          <div className="mt-5 p-[12px_14px] bg-[var(--blue-50)] rounded-[var(--r-md)] text-[12px] text-[var(--blue-600)]">
            <div className="font-bold mb-1 text-[var(--blue-700)]">Demo credentials</div>
            <div>HP: <b>081234567890</b> · Sandi: <b>password123</b></div>
          </div>
        </form>
      </div>
    </div>
  )
}
