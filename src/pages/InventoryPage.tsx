import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowDownToLine,
  Boxes,
  ChevronDown,
  Minus,
  PackageCheck,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../context/StoreContext'
import { api, errorMessage } from '../lib/api'
import type { Product } from '../types'

interface InventoryItem extends Product {
  sku: string
  minimum: number
}

function toInventoryItem(product: Product): InventoryItem {
  return {
    ...product,
    sku: product.sku ?? `KL-${product.id.toUpperCase()}`,
    minimum: product.minimumStock ?? (product.category === 'Pastry' ? 5 : 10),
  }
}

export function InventoryPage() {
  const { refreshProducts } = useStore()
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'Semua' | 'Menipis'>('Semua')
  const [selected, setSelected] = useState<InventoryItem | null>(null)
  const [adjustment, setAdjustment] = useState(5)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api.products
      .list(true)
      .then((result) => {
        if (active) {
          setInventory(result.map(toInventoryItem))
          setPageError(null)
        }
      })
      .catch((error) => {
        if (active) setPageError(errorMessage(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const visibleItems = useMemo(
    () =>
      inventory.filter((item) => {
        const matchesQuery =
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.sku.toLowerCase().includes(query.toLowerCase())
        const matchesFilter = filter === 'Semua' || item.stock <= item.minimum
        return matchesQuery && matchesFilter
      }),
    [inventory, query, filter],
  )

  const saveAdjustment = async () => {
    if (!selected) return
    setSaving(true)
    setPageError(null)
    try {
      const product = await api.products.adjustStock(
        selected.id,
        adjustment,
        'Restock produk',
      )
      setInventory((current) =>
        current.map((item) =>
          item.id === selected.id ? toInventoryItem(product) : item,
        ),
      )
      setSelected(null)
      setAdjustment(5)
      void refreshProducts()
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <header className="border-b border-black/6 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-[-0.04em] text-ink sm:text-2xl">Inventori</h1>
            <p className="mt-1 text-[10px] text-ink-muted">Pantau stok produk jadi secara real-time</p>
          </div>
          <button
            type="button"
            onClick={() => inventory[0] && setSelected(inventory[0])}
            disabled={inventory.length === 0}
            className="dark-button px-4 py-3 text-[10px]"
          >
            <Plus className="size-4" /> Penyesuaian stok
          </button>
        </div>
      </header>

      <div className="p-4 sm:p-6 lg:p-8">
        {pageError && (
          <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-[9px] font-semibold text-red-700">
            {pageError}
          </p>
        )}
        {loading && (
          <p className="mb-4 text-[9px] font-semibold text-ink-muted">Memuat inventori...</p>
        )}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Total produk', value: inventory.length, icon: Boxes, tone: 'text-forest bg-sage' },
            { label: 'Stok tersedia', value: inventory.reduce((sum, item) => sum + item.stock, 0), icon: PackageCheck, tone: 'text-blue-700 bg-blue-50' },
            { label: 'Stok menipis', value: inventory.filter((item) => item.stock <= item.minimum && item.stock > 0).length, icon: AlertTriangle, tone: 'text-amber-700 bg-amber-soft' },
            { label: 'Stok habis', value: inventory.filter((item) => item.stock === 0).length, icon: X, tone: 'text-red-600 bg-red-50' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-[18px] border border-black/5 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-[8px] font-bold tracking-wide text-ink-muted uppercase">{stat.label}</p>
                <span className={`grid size-8 place-items-center rounded-lg ${stat.tone}`}>
                  <stat.icon className="size-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-5 overflow-hidden rounded-[22px] border border-black/5 bg-white">
          <div className="flex flex-col gap-3 border-b border-black/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-1 rounded-xl bg-sage p-1">
              {(['Semua', 'Menipis'] as const).map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-3 py-2 text-[9px] font-extrabold transition ${filter === item ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'}`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <label className="relative flex-1 sm:w-60">
                <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-muted" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari produk atau SKU..."
                  className="h-10 w-full rounded-xl border border-black/6 bg-white pr-3 pl-9 text-[10px] outline-none focus:border-forest/30"
                />
              </label>
              <button type="button" className="icon-button rounded-xl bg-sage" aria-label="Filter">
                <SlidersHorizontal className="size-4" />
              </button>
              <button type="button" className="icon-button hidden rounded-xl bg-sage sm:grid" aria-label="Ekspor">
                <ArrowDownToLine className="size-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="bg-sage/55 text-[8px] font-bold tracking-wide text-ink-muted uppercase">
                  <th className="px-5 py-3">Produk</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Stok</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => {
                  const isLow = item.stock <= item.minimum
                  return (
                    <tr key={item.id} className="border-t border-black/5 text-[10px] transition hover:bg-sage/25">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={item.image} alt="" className="size-10 rounded-xl object-cover" />
                          <div>
                            <p className="font-extrabold text-ink">{item.name}</p>
                            <p className="mt-0.5 text-[8px] text-ink-muted">{item.shortName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[9px] text-ink-muted">{item.sku}</td>
                      <td className="px-4 py-3 font-semibold text-ink/65">{item.category}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className={`min-w-8 font-extrabold ${isLow ? 'text-red-600' : 'text-ink'}`}>{item.stock}</span>
                          <div className="h-1 w-16 overflow-hidden rounded-full bg-sage">
                            <div className={`h-full rounded-full ${isLow ? 'bg-red-400' : 'bg-forest'}`} style={{ width: `${Math.min(100, item.stock * 4)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-1 text-[7px] font-extrabold ${item.stock === 0 ? 'bg-red-50 text-red-700' : isLow ? 'bg-amber-soft text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                          {item.stock === 0 ? 'HABIS' : isLow ? 'MENIPIS' : 'TERSEDIA'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(item)
                            setAdjustment(5)
                          }}
                          className="rounded-lg border border-black/7 px-3 py-2 text-[8px] font-extrabold text-forest transition hover:bg-forest hover:text-white"
                        >
                          Sesuaikan
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {selected && (
          <StockModal
            item={selected}
            adjustment={adjustment}
            setAdjustment={setAdjustment}
            onClose={() => setSelected(null)}
            onSave={() => void saveAdjustment()}
            saving={saving}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function StockModal({
  item,
  adjustment,
  setAdjustment,
  onClose,
  onSave,
  saving,
}: {
  item: InventoryItem
  adjustment: number
  setAdjustment: (value: number) => void
  onClose: () => void
  onSave: () => void
  saving: boolean
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] grid place-items-center bg-ink/45 p-4 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        className="w-full max-w-[440px] rounded-[26px] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow">Penyesuaian stok</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink">Perbarui jumlah produk</h2>
          </div>
          <button type="button" onClick={onClose} className="icon-button bg-sage" aria-label="Tutup">
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-sage p-3">
          <img src={item.image} alt="" className="size-14 rounded-xl object-cover" />
          <div className="flex-1">
            <p className="text-xs font-extrabold text-ink">{item.name}</p>
            <p className="mt-1 text-[9px] text-ink-muted">{item.sku} · Stok saat ini {item.stock}</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="field-label">Jumlah perubahan</p>
          <div className="flex items-center justify-center gap-4 rounded-2xl border border-black/7 p-4">
            <button
              type="button"
              onClick={() => setAdjustment(adjustment - 1)}
              className="grid size-10 place-items-center rounded-xl bg-sage text-forest"
            >
              <Minus className="size-4" />
            </button>
            <div className="min-w-24 text-center">
              <p className={`text-3xl font-extrabold tracking-tight ${adjustment >= 0 ? 'text-forest' : 'text-red-600'}`}>
                {adjustment > 0 ? `+${adjustment}` : adjustment}
              </p>
              <p className="text-[8px] text-ink-muted">stok menjadi {Math.max(0, item.stock + adjustment)}</p>
            </div>
            <button
              type="button"
              onClick={() => setAdjustment(adjustment + 1)}
              className="grid size-10 place-items-center rounded-xl bg-forest text-lime"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        <label className="mt-4 block">
          <span className="field-label">Alasan penyesuaian</span>
          <button type="button" className="flex h-12 w-full items-center justify-between rounded-xl border border-black/8 px-4 text-left text-[10px] font-semibold text-ink">
            Restock produk <ChevronDown className="size-3.5 text-ink-muted" />
          </button>
        </label>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="primary-button mt-5 w-full justify-center py-4 disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? 'Menyimpan...' : 'Simpan penyesuaian'}
        </button>
      </motion.div>
    </motion.div>
  )
}
