import type {
  CafeTable,
  CustomerProfile,
  DashboardData,
  PaymentMethod,
  PlacedOrder,
  PosOrder,
  Product,
  ReportData,
  ReportPeriod,
  StaffMember,
  StoreSettings,
} from '../types'

interface ApiEnvelope<T> {
  data: T
}

interface ApiErrorEnvelope {
  error?: {
    code?: string
    message?: string
    details?: unknown
  }
}

export class ApiClientError extends Error {
  status: number
  code: string
  details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  const payload = (await response.json().catch(() => ({}))) as
    | ApiEnvelope<T>
    | ApiErrorEnvelope

  if (!response.ok) {
    const error = 'error' in payload ? payload.error : undefined
    throw new ApiClientError(
      response.status,
      error?.code ?? 'REQUEST_FAILED',
      error?.message ?? 'Permintaan ke server gagal.',
      error?.details,
    )
  }

  return (payload as ApiEnvelope<T>).data
}

function jsonBody(value: unknown) {
  return JSON.stringify(value)
}

export const api = {
  products: {
    list: (includeInactive = false) =>
      request<Product[]>(
        `/api/products${includeInactive ? '?includeInactive=true' : ''}`,
      ),
    create: (input: Partial<Product>) =>
      request<Product>('/api/products', {
        method: 'POST',
        body: jsonBody(input),
      }),
    update: (id: string, input: Partial<Product>) =>
      request<Product>(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: jsonBody(input),
      }),
    adjustStock: (id: string, quantity: number, reason: string) =>
      request<Product>(`/api/inventory/${encodeURIComponent(id)}/adjust`, {
        method: 'POST',
        body: jsonBody({ quantity, reason }),
      }),
  },
  orders: {
    list: () => request<PlacedOrder[]>('/api/orders'),
    get: (code: string) =>
      request<PlacedOrder>(`/api/orders/${encodeURIComponent(code)}`),
    create: (input: {
      orderType: 'dine-in' | 'takeaway'
      payment: PaymentMethod
      customerName: string
      phone: string
      tableNumber?: string
      items: Array<{
        productId: string
        quantity: number
        size: 'Regular' | 'Large'
        temperature: 'Ice' | 'Hot'
        note: string
      }>
    }) =>
      request<PlacedOrder>('/api/orders', {
        method: 'POST',
        body: jsonBody(input),
      }),
    confirmPayment: (code: string) =>
      request<PlacedOrder>(`/api/orders/${encodeURIComponent(code)}/pay`, {
        method: 'POST',
      }),
    advance: (code: string) =>
      request<PlacedOrder>(`/api/orders/${encodeURIComponent(code)}/advance`, {
        method: 'POST',
      }),
    pos: () => request<PosOrder[]>('/api/pos/orders'),
  },
  profile: {
    get: () => request<CustomerProfile>('/api/profile'),
    orders: () => request<PlacedOrder[]>('/api/profile/orders'),
    update: (input: {
      name?: string
      phone?: string
      email?: string
      orderNotifications?: boolean
      promoNotifications?: boolean
    }) =>
      request<CustomerProfile>('/api/profile', {
        method: 'PATCH',
        body: jsonBody(input),
      }),
  },
  dashboard: () => request<DashboardData>('/api/dashboard'),
  reports: (period: ReportPeriod) =>
    request<ReportData>(`/api/reports?period=${period}`),
  reportExportUrl: (period: ReportPeriod) =>
    `/api/reports/export?period=${encodeURIComponent(period)}`,
  tables: {
    list: () => request<CafeTable[]>('/api/tables'),
    create: (number?: string) =>
      request<CafeTable>('/api/tables', {
        method: 'POST',
        body: jsonBody(number ? { number } : {}),
      }),
  },
  staff: {
    list: () => request<StaffMember[]>('/api/staff'),
    create: (input: { name: string; role: string; email: string }) =>
      request<StaffMember>('/api/staff', {
        method: 'POST',
        body: jsonBody(input),
      }),
  },
  settings: {
    get: () => request<StoreSettings>('/api/settings'),
    update: (input: Partial<StoreSettings>) =>
      request<StoreSettings>('/api/settings', {
        method: 'PATCH',
        body: jsonBody(input),
      }),
  },
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Terjadi kesalahan. Silakan coba lagi.'
}
