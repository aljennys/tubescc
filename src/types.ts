export type Category = 'Semua' | 'Kopi Susu' | 'Espresso' | 'Non Kopi' | 'Pastry'

export interface Product {
  id: string
  name: string
  shortName: string
  description: string
  price: number
  category: Exclude<Category, 'Semua'>
  image: string
  badge?: string
  rating: number
  stock: number
  calories?: number
  minimumStock?: number
  sku?: string
  active?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface ProductOptions {
  size: 'Regular' | 'Large'
  temperature: 'Ice' | 'Hot'
  note: string
}

export interface CartItem extends ProductOptions {
  key: string
  product: Product
  quantity: number
  unitPrice: number
}

export type OrderType = 'dine-in' | 'takeaway'
export type PaymentMethod = 'cash' | 'qris'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired'
export type OrderStatus = 'new' | 'processing' | 'ready' | 'completed' | 'cancelled'

export interface PlacedOrder {
  code: string
  sequence?: number
  items: CartItem[]
  subtotal: number
  serviceFee: number
  total: number
  orderType: OrderType
  payment: PaymentMethod
  customerName: string
  phone: string
  table: string | null
  tableNumber?: string | null
  paymentStatus?: PaymentStatus
  status?: OrderStatus
  note?: string | null
  createdAt?: string
  updatedAt?: string
  paidAt?: string | null
  completedAt?: string | null
  paymentDetails?: {
    id: string
    method: PaymentMethod
    amount: number
    status: PaymentStatus
    provider: string
    reference: string
    expiresAt: string
    createdAt: string
    paidAt: string | null
  } | null
}

export type PosStatus = 'new' | 'processing' | 'ready'

export interface PosOrder {
  id: string
  code: string
  customer: string
  type: 'Dine in' | 'Takeaway'
  table?: string
  items: string[]
  total: number
  payment: 'QRIS' | 'Tunai'
  paid: boolean
  time: string
  status: PosStatus
  note?: string
}

export interface CustomerProfile {
  id: string
  name: string
  phone: string
  email: string
  memberSince: string
  points: number
  visits: number
  monthlyCups: number
  favoriteProduct: Product | null
  notifications: {
    orders: boolean
    promos: boolean
  }
  loyalty: {
    stamps: number
    goal: number
    remaining: number
  }
}

export interface CafeTable {
  id: string
  number: string
  qrCode: string
  status: 'available' | 'occupied'
  occupied: boolean
  active: boolean
}

export interface StaffMember {
  id: string
  name: string
  role: string
  email: string
  active: boolean
}

export interface StoreSettings {
  storeName: string
  address: string
  whatsapp: string
  opensAt: string
  closesAt: string
  preparationEstimate: string
  dailySalesTarget: number
}

export interface DashboardData {
  date: string
  metrics: {
    revenue: number
    revenueChange: number
    transactions: number
    transactionChange: number
    averageOrder: number
    averageOrderChange: number
    productsSold: number
    productsChange: number
  }
  weekly: Array<{
    date: string
    revenue: number
    transactions: number
  }>
  bestSellers: Array<{
    productId: string
    name: string
    quantity: number
    revenue: number
  }>
  target: {
    current: number
    target: number
    remaining: number
    percentage: number
  }
  recentOrders: PlacedOrder[]
  lowStock: Product[]
}

export type ReportPeriod = 'day' | 'week' | 'month'

export interface ReportData {
  period: ReportPeriod
  generatedAt: string
  summary: {
    grossRevenue: number
    completedTransactions: number
    qrisRevenue: number
    productsSold: number
  }
  categories: Array<{
    label: string
    revenue: number
  }>
  insights: {
    peakHour: string
    bestSeller: string
    bestSellerQuantity: number
    qrisShare: number
  }
}
