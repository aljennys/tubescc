import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowRight,
  Clock3,
  Grid2X2,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MenuCard } from '../components/MenuCard'
import { ProductModal } from '../components/ProductModal'
import { useStore } from '../context/StoreContext'
import { categories } from '../data/products'
import { formatCurrency } from '../lib/format'
import type { Category, Product } from '../types'

export function MenuPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('Semua')
  const [query, setQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const {
    cartCount,
    subtotal,
    setCartOpen,
    products,
    productsLoading,
    productsError,
    refreshProducts,
  } = useStore()

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === 'Semua' || product.category === activeCategory
      const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase())
      return matchesCategory && matchesQuery
    })
  }, [activeCategory, products, query])

  const categoryCount = (category: Category) =>
    category === 'Semua'
      ? products.length
      : products.filter((product) => product.category === category).length

  return (
    <div className="min-h-screen bg-cream pb-28 sm:pb-16">
      <section className="border-y border-forest/10 bg-[#dbe5d7]">
        <div className="page-shell py-8 sm:py-10">
          <div className="grid gap-7 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="flex items-center gap-2 text-[9px] font-bold tracking-[0.16em] text-forest uppercase">
                <span className="h-px w-5 bg-forest/50" />
                Menu Kopi Laju
              </p>
              <h1 className="mt-3 max-w-2xl font-display text-[2.55rem] leading-[0.98] font-bold tracking-[-0.05em] text-ink sm:text-5xl">
                Pilih yang pas
                <br className="hidden sm:block" /> untuk jedamu.
              </h1>
              <p className="mt-4 max-w-lg text-xs leading-6 text-ink-muted">
                Semua dibuat setelah dipesan. Atur ukuran, suhu, dan catatan sesuai
                caramu menikmati kopi.
              </p>
            </div>

            <div className="grid min-w-[260px] grid-cols-2 overflow-hidden rounded-[14px] border border-forest/12 bg-cream/70">
              <div className="border-r border-forest/10 px-4 py-3">
                <p className="text-[8px] font-bold tracking-wider text-ink-muted uppercase">
                  Pesanan
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[10px] font-bold text-ink">
                  <MapPin className="size-3 text-forest" />
                  Dine-in · Meja 07
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-[8px] font-bold tracking-wider text-ink-muted uppercase">
                  Waktu racik
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[10px] font-bold text-ink">
                  <Clock3 className="size-3 text-lime" />
                  8—12 menit
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-7 sm:py-10">
        <div className="mb-5 md:hidden">
          <label className="relative block">
            <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari kopi atau pastry..."
              className="h-12 w-full rounded-[12px] border border-forest/12 bg-white pr-11 pl-11 text-xs font-medium outline-none transition focus:border-forest/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-4 -translate-y-1/2 text-ink-muted"
                aria-label="Hapus pencarian"
              >
                <X className="size-3.5" />
              </button>
            )}
          </label>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((category) => (
              <button
                type="button"
                key={category.name}
                onClick={() => setActiveCategory(category.name)}
                className={`shrink-0 rounded-[10px] border px-3.5 py-2.5 text-[10px] font-bold transition ${
                  activeCategory === category.name
                    ? 'border-forest bg-forest text-cream'
                    : 'border-forest/12 bg-white text-ink-muted'
                }`}
              >
                <span className="mr-1.5">{category.emoji}</span>
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[190px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-8">
          <aside className="hidden self-start md:sticky md:top-[100px] md:block">
            <label className="relative block">
              <Search className="absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari menu..."
                className="h-11 w-full rounded-[10px] border border-forest/12 bg-white pr-9 pl-10 text-[10px] font-medium outline-none transition placeholder:text-ink-muted/60 focus:border-forest/40"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted"
                  aria-label="Hapus pencarian"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </label>

            <div className="mt-6 border-t border-forest/15 pt-5">
              <p className="mb-2 text-[8px] font-bold tracking-[0.16em] text-ink-muted uppercase">
                Kategori menu
              </p>
              <nav className="space-y-0.5" aria-label="Kategori menu">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category.name}
                    onClick={() => setActiveCategory(category.name)}
                    className={`group flex w-full items-center gap-3 border-l-2 px-3 py-3 text-left transition ${
                      activeCategory === category.name
                        ? 'border-forest bg-[#e6ecdf] text-forest'
                        : 'border-transparent text-ink-muted hover:border-forest/25 hover:bg-white/60 hover:text-ink'
                    }`}
                  >
                    <span className="w-4 text-center text-sm">{category.emoji}</span>
                    <span className="flex-1 text-[10px] font-bold">{category.name}</span>
                    <span className="text-[8px] opacity-55">
                      {String(categoryCount(category.name)).padStart(2, '0')}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="mt-6 border-t border-forest/15 pt-5">
              <div className="relative overflow-hidden rounded-[14px] bg-forest p-4 text-cream">
                <Sparkles className="absolute -right-3 -bottom-3 size-20 text-white/5" />
                <p className="text-[8px] font-bold tracking-[0.14em] text-cream/55 uppercase">
                  Racikan minggu ini
                </p>
                <p className="mt-2 font-display text-lg leading-5 font-bold">
                  Sea Salt
                  <br />
                  Cloud
                </p>
                 <button
                   type="button"
                   onClick={() =>
                     setSelectedProduct(
                       products.find((product) => product.id === 'sea-salt-cloud') ?? null,
                     )
                   }
                  className="mt-4 inline-flex items-center gap-1.5 text-[9px] font-bold text-[#f3b189]"
                >
                  Lihat racikan <ArrowRight className="size-3" />
                </button>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex items-end justify-between border-b border-forest/15 pb-4">
              <div>
                <p className="text-[8px] font-bold tracking-[0.15em] text-forest uppercase">
                  {activeCategory}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">
                  {activeCategory === 'Semua'
                    ? 'Semua yang tersedia'
                    : `Pilihan ${activeCategory}`}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-ink-muted">
                <Grid2X2 className="size-3.5 text-forest" />
                {filteredProducts.length} menu
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              {productsLoading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 xl:grid-cols-3"
                >
                  {Array.from({ length: 6 }, (_, index) => (
                    <div
                      key={index}
                      className="aspect-[0.78] animate-pulse rounded-[18px] bg-white/60"
                    />
                  ))}
                </motion.div>
              ) : productsError ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border border-dashed border-red-300 bg-white/40 py-16 text-center"
                >
                  <p className="font-display text-xl font-bold text-ink">
                    Menu belum dapat dimuat
                  </p>
                  <p className="mt-2 text-xs text-ink-muted">{productsError}</p>
                  <button
                    type="button"
                    onClick={() => void refreshProducts()}
                    className="text-link mt-5"
                  >
                    Coba lagi
                  </button>
                </motion.div>
              ) : filteredProducts.length > 0 ? (
                <motion.div
                  layout
                  className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 xl:grid-cols-3"
                >
                  {filteredProducts.map((product) => (
                    <MenuCard
                      key={product.id}
                      product={product}
                      onSelect={setSelectedProduct}
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border border-dashed border-forest/20 bg-white/35 py-20 text-center"
                >
                  <p className="font-display text-xl font-bold text-ink">
                    Menu belum ketemu
                  </p>
                  <p className="mt-2 text-xs text-ink-muted">
                    Coba kata kunci yang lain, ya.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-link mt-5"
                  >
                    Tampilkan semua
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed right-3 bottom-3 left-3 z-40 rounded-[17px] bg-ink p-2 shadow-2xl sm:hidden"
          >
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex w-full items-center gap-3 rounded-[13px] px-2 py-1 text-left text-cream"
            >
              <span className="relative grid size-10 place-items-center rounded-[10px] bg-lime text-white">
                <ShoppingBag className="size-[18px]" />
                <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-white text-[9px] font-extrabold text-ink">
                  {cartCount}
                </span>
              </span>
              <span className="flex-1">
                <span className="block text-[9px] text-cream/45">Total sementara</span>
                <span className="text-sm font-bold">{formatCurrency(subtotal)}</span>
              </span>
              <span className="flex items-center gap-1.5 pr-2 text-[10px] font-bold">
                Lihat <ArrowRight className="size-3.5" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {cartCount === 0 && (
        <div className="page-shell pb-10 text-center sm:hidden">
          <Link to="/" className="text-link">
            Kembali ke beranda
          </Link>
        </div>
      )}

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  )
}
