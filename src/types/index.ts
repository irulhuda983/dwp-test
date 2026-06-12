export type MemberType = 'gold' | 'silver' | 'regular'
export type PackageCategory = 'harian' | 'mingguan' | 'bulanan' | 'promo'
export type TransactionStatus = 'success' | 'pending' | 'failed'
export type BadgeVariant = 'red' | 'green' | 'dark' | null
export type BadgeTone = 'brand' | 'accent' | 'promo' | 'neutral' | 'success' | 'warning'

export interface ActivePackage {
  packageId: string
  name: string
  quota: number
  quotaUsed: number
  quotaUnit: string
  expiryDate: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  email: string
  password: string
  saldo: number
  poin: number
  memberType: MemberType
  activePackage: ActivePackage | null
  createdAt: string
}

export interface InternetPackage {
  id: string
  name: string
  quota: number
  quotaUnit: string
  speed: string
  provider: string
  category: PackageCategory
  validDays: number
  price: number
  originalPrice: number | null
  badge: string | null
  badgeVariant: BadgeVariant
  tone: BadgeTone | null
  featured: boolean
  isPopular: boolean
  description: string
}

export interface Transaction {
  id: string
  customerId: string
  packageId: string
  packageName: string
  quota: number
  quotaUnit: string
  price: number
  paymentMethod: string
  status: TransactionStatus
  createdAt: string
}

export interface AuthContextValue {
  customer: Customer | null
  login: (phone: string, password: string) => Promise<boolean>
  logout: () => void
  updateCustomer: (data: Partial<Customer>) => Promise<void>
}
