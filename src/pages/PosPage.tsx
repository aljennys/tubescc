import { AnimatePresence, motion } from 'motion/react'
import {
  Banknote,
  Bell,
  Check,
  ChevronRight,
  Clock3,
  Coffee,
  CreditCard,
  MoreHorizontal,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Timer,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { PosOrder, PosStatus } from '../types'

const columns: { status: PosStatus; label: string; color: string; dot: string }[] = [
  { status: 'new', label: 'Pesanan baru', color: 'bg-amber-soft', dot: 'bg-amber-500' },
  { status: 'processing', label: 'Sedang diracik', color: 'bg-blue-50', dot: 'bg-blue-500' },
  { status: 'ready', label: 'Siap diambil', color: 'bg-lime/20', dot: 'bg-lime-600' },
]
const currentDateLabel = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'full',
}).format(new Date())

export function PosPage() {
  const [orders, setOrders] = useState<PosOrder[]>([])
  const [selectedOrder, setSelectedOrder] = useState<PosOrder | null>(null)
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<'Semua' | 'Dine in' | 'Takeaway'>(
    'Semua',
  )
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  const loadOrders = useCallback(async () => {
    try {
      const nextOrders = await api.orders.pos()
      setOrders(nextOrders)
      setSelectedOrder((current) =>
        current ? nextOrders.find((order) => order.code === current.code) ?? null : null,
      )
      setPageError(null)
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(loadOrders)
    const timer = window.setInterval(() => void loadOrders(), 10_000)
    return () => window.clearInterval(timer)
  }, [loadOrders])

  const visibleOrders = useMemo(
    () =>
      orders.filter((order) => {
        const matchesQuery =
          order.id.toLowerCase().includes(query.toLowerCase()) ||
          order.customer.toLowerCase().includes(query.toLowerCase())
        const matchesFilter = activeFilter === 'Semua' || order.type === activeFilter
        return matchesQuery && matchesFilter
      }),
    [orders, query, activeFilter],
  )

  const updateOrder = async (order: PosOrder) => {
    setActionLoading(true)
    setPageError(null)
    try {
      await api.orders.advance(order.code)
      await loadOrders()
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-black/6 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-[-0.04em] text-ink sm:text-2xl">
                Point of Sale
              </h1>
              <span className="rounded-full bg-lime/25 px-2 py-1 text-[8px] font-extrabold text-forest">
                LIVE
              </span>
            </div>
            <p className="mt-1 text-[10px] text-ink-muted">
              {currentDateLabel} · Shift pagi
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-xl bg-sage px-3 py-2.5 sm:flex">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span className="text-[9px] font-bold text-forest">Kasir aktif · 07:32</span>
            </div>
            <button type="button" className="icon-button bg-sage" aria-label="Notifikasi">
              <Bell className="size-4" />
            </button>
            <Link to="/menu" className="dark-button px-4 py-3 text-[10px]">
              <Plus className="size-4" />
              Pesanan baru
            </Link>
          </div>
        </div>
      </header>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Antrean aktif', value: orders.length, icon: ShoppingBag },
            {
              label: 'Rata-rata siap',
              value: '9 mnt',
              icon: Timer,
            },
            { label: 'Dine-in', value: orders.filter((o) => o.type === 'Dine in').length, icon: Users },
             {
               label: 'Penjualan shift',
               value: formatCurrency(
                 orders
                   .filter((order) => order.paid)
                   .reduce((total, order) => total + order.total, 0),
               ),
               icon: CreditCard,
             },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-black/5 bg-white p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[8px] font-bold tracking-wide text-ink-muted uppercase">
                  {stat.label}
                </p>
                <stat.icon className="size-3.5 text-forest" />
              </div>
              <p className="mt-2 text-xl font-extrabold tracking-tight text-ink">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1 rounded-xl bg-white p-1">
            {(['Semua', 'Dine in', 'Takeaway'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3 py-2 text-[9px] font-extrabold transition ${
                  activeFilter === filter ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <label className="relative flex-1 sm:w-56">
              <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari pesanan..."
                className="h-10 w-full rounded-xl border border-black/6 bg-white pr-3 pl-9 text-[10px] outline-none focus:border-forest/30"
              />
            </label>
            <button type="button" className="icon-button rounded-xl bg-white" aria-label="Filter">
              <SlidersHorizontal className="size-4" />
            </button>
          </div>
        </div>

        {pageError && (
          <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-[9px] font-semibold text-red-700">
            {pageError}
          </p>
        )}
        {loading && (
          <p className="mb-4 text-[9px] font-semibold text-ink-muted">Memuat antrean...</p>
        )}

        <div className="grid items-start gap-4 xl:grid-cols-3">
          {columns.map((column) => {
            const columnOrders = visibleOrders.filter((order) => order.status === column.status)
            return (
              <section key={column.status} className="rounded-[22px] bg-black/[0.025] p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${column.dot}`} />
                    <h2 className="text-xs font-extrabold text-ink">{column.label}</h2>
                    <span className={`grid size-5 place-items-center rounded-full ${column.color} text-[8px] font-extrabold text-ink`}>
                      {columnOrders.length}
                    </span>
                  </div>
                  <MoreHorizontal className="size-4 text-ink-muted" />
                </div>
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {columnOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onClick={() => setSelectedOrder(order)}
                      />
                    ))}
                  </AnimatePresence>
                  {columnOrders.length === 0 && (
                    <div className="grid min-h-28 place-items-center rounded-2xl border border-dashed border-black/8 text-center">
                      <div>
                        <Coffee className="mx-auto size-5 text-ink/15" />
                        <p className="mt-2 text-[9px] font-bold text-ink/30">Tidak ada pesanan</p>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <OrderDetail
            order={selectedOrder}
            onClose={() => setSelectedOrder(null)}
            onAction={() => void updateOrder(selectedOrder)}
            busy={actionLoading}
            error={pageError}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function OrderCard({ order, onClick }: { order: PosOrder; onClick: () => void }) {
  return (
    <motion.button
      layout
      type="button"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="w-full rounded-[18px] border border-black/5 bg-white p-4 text-left shadow-[0_5px_20px_rgba(23,35,29,0.035)] transition hover:border-forest/15 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-ink">{order.id}</span>
            {!order.paid && (
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[7px] font-extrabold text-red-600">
                BELUM BAYAR
              </span>
            )}
          </div>
          <p className="mt-1 text-[10px] font-bold text-ink-muted">{order.customer}</p>
        </div>
        <span className="flex items-center gap-1 text-[8px] font-bold text-ink-muted">
          <Clock3 className="size-3" /> {order.time}
        </span>
      </div>
      <div className="my-3 space-y-1.5 border-y border-dashed border-black/7 py-3">
        {order.items.map((item) => (
          <p key={item} className="text-[10px] font-semibold text-ink/75">{item}</p>
        ))}
        {order.note && (
          <p className="rounded-lg bg-amber-soft px-2 py-1.5 text-[8px] font-semibold text-amber-800">
            Catatan: {order.note}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-sage px-2.5 py-1 text-[8px] font-bold text-forest">
          {order.table ?? order.type}
        </span>
        <span className="flex items-center gap-2">
          <span className="text-[8px] font-bold text-ink-muted">{order.payment}</span>
          <span className="text-xs font-extrabold text-ink">{formatCurrency(order.total)}</span>
        </span>
      </div>
    </motion.button>
  )
}

function OrderDetail({
  order,
  onClose,
  onAction,
  busy,
  error,
}: {
  order: PosOrder
  onClose: () => void
  onAction: () => void
  busy: boolean
  error: string | null
}) {
  const buttonLabel = !order.paid
    ? 'Konfirmasi pembayaran tunai'
    : order.status === 'new'
      ? 'Mulai racik pesanan'
      : order.status === 'processing'
        ? 'Tandai siap diambil'
        : 'Selesaikan pesanan'

  return (
    <>
      <motion.button
        type="button"
        className="fixed inset-0 z-50 bg-ink/35 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-label="Tutup detail"
      />
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed top-0 right-0 z-[51] flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-black/6 p-5">
          <div>
            <p className="text-[9px] font-bold tracking-wider text-ink-muted uppercase">Detail pesanan</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink">{order.id}</h2>
          </div>
          <button type="button" onClick={onClose} className="icon-button bg-sage" aria-label="Tutup">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex items-center justify-between rounded-2xl bg-sage p-4">
            <div>
              <p className="text-sm font-extrabold text-ink">{order.customer}</p>
              <p className="mt-1 text-[9px] text-ink-muted">{order.table ?? 'Takeaway'}</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-[9px] font-extrabold text-forest">
              {order.type}
            </span>
          </div>

          <div className="mt-6">
            <p className="text-[9px] font-bold tracking-wider text-ink-muted uppercase">Item pesanan</p>
            <div className="mt-3 space-y-3">
              {order.items.map((item, index) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-forest text-[10px] font-extrabold text-lime">
                    {index + 1}
                  </span>
                  <span className="flex-1 text-xs font-bold text-ink">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {order.note && (
            <div className="mt-6 rounded-2xl bg-amber-soft p-4">
              <p className="text-[9px] font-extrabold text-amber-800">CATATAN CUSTOMER</p>
              <p className="mt-1 text-xs text-amber-900">{order.note}</p>
            </div>
          )}

          <div className="mt-6 space-y-3 border-t border-dashed border-black/10 pt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-muted">Metode bayar</span>
              <span className="flex items-center gap-1.5 font-bold text-ink">
                {order.payment === 'Tunai' ? <Banknote className="size-4" /> : <CreditCard className="size-4" />}
                {order.payment}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-muted">Total</span>
              <span className="text-xl font-extrabold text-forest">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
        <div className="border-t border-black/6 p-5">
          {error && (
            <p className="mb-3 text-center text-[9px] font-semibold text-red-600">{error}</p>
          )}
          <button
            type="button"
            onClick={onAction}
            disabled={busy}
            className="primary-button w-full justify-center py-4 disabled:cursor-wait disabled:opacity-60"
          >
            {order.status === 'ready' ? <Check className="size-4" /> : <ChevronRight className="size-4" />}
            {busy ? 'Menyimpan...' : buttonLabel}
          </button>
        </div>
      </motion.aside>
    </>
  )
}
