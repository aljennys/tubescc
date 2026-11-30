import { AnimatePresence, motion } from 'motion/react'
import { Check, Flame, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../context/StoreContext'
import { formatCurrency } from '../lib/format'
import type { Product, ProductOptions } from '../types'

interface ProductModalProps {
  product: Product | null
  onClose: () => void
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  return (
    <AnimatePresence>
      {product && (
        <ProductModalContent key={product.id} product={product} onClose={onClose} />
      )}
    </AnimatePresence>
  )
}

function ProductModalContent({
  product,
  onClose,
}: {
  product: Product
  onClose: () => void
}) {
  const [size, setSize] = useState<ProductOptions['size']>('Regular')
  const [temperature, setTemperature] =
    useState<ProductOptions['temperature']>(
      product.category === 'Pastry' ? 'Hot' : 'Ice',
    )
  const [note, setNote] = useState('')
  const [quantity, setQuantity] = useState(1)
  const { addToCart } = useStore()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const total = useMemo(
    () => (product.price + (size === 'Large' ? 5000 : 0)) * quantity,
    [product, quantity, size],
  )

  const handleAdd = () => {
    if (product.stock <= 0) return
    addToCart(product, { size, temperature, note }, quantity)
    onClose()
  }

  return (
    <motion.div
          className="fixed inset-0 z-[70] grid place-items-end bg-ink/55 p-0 backdrop-blur-[3px] md:place-items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${product.name}`}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="max-h-[94svh] w-full overflow-y-auto rounded-t-[30px] bg-cream shadow-2xl md:max-w-[900px] md:rounded-[32px]"
          >
            <div className="grid md:grid-cols-[0.9fr_1.1fr]">
              <div className="relative min-h-[270px] overflow-hidden bg-sage md:min-h-full">
                <img
                  src={product.image}
                  alt={product.name}
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
                {product.badge && (
                  <span className="absolute top-5 left-5 rounded-full bg-lime px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-ink uppercase">
                    {product.badge}
                  </span>
                )}
                <div className="absolute bottom-5 left-5 flex gap-2">
                  <span className="glass-chip">
                    <Star className="size-3 fill-lime text-lime" />
                    {product.rating}
                  </span>
                  <span className="glass-chip">
                    <Flame className="size-3" />
                    {product.calories} kkal
                  </span>
                </div>
              </div>

              <div className="relative p-5 sm:p-7 md:p-9">
                <button
                  type="button"
                  onClick={onClose}
                  className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-white text-ink shadow-sm transition hover:rotate-6 hover:bg-lime md:top-5 md:right-5"
                  aria-label="Tutup detail produk"
                >
                  <X className="size-[18px]" />
                </button>

                <p className="eyebrow mb-2">{product.category}</p>
                <h2 className="max-w-[85%] text-3xl font-extrabold tracking-[-0.05em] text-ink">
                  {product.name}
                </h2>
                <p className="mt-3 text-sm leading-6 text-ink-muted">
                  {product.description}
                </p>

                <OptionGroup label="Pilih ukuran">
                  {(['Regular', 'Large'] as const).map((option) => (
                    <OptionButton
                      key={option}
                      active={size === option}
                      onClick={() => setSize(option)}
                      label={option}
                      meta={option === 'Large' ? '+Rp 5.000' : '12 oz'}
                    />
                  ))}
                </OptionGroup>

                {product.category !== 'Pastry' && (
                  <OptionGroup label="Penyajian">
                    {(['Ice', 'Hot'] as const).map((option) => (
                      <OptionButton
                        key={option}
                        active={temperature === option}
                        onClick={() => setTemperature(option)}
                        label={option === 'Ice' ? 'Dingin' : 'Panas'}
                        meta={option === 'Ice' ? 'Iced' : 'Hot'}
                      />
                    ))}
                  </OptionGroup>
                )}

                <label className="mt-5 block">
                  <span className="mb-2 block text-xs font-extrabold text-ink">
                    Catatan <span className="font-medium text-ink-muted">(opsional)</span>
                  </span>
                  <input
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Contoh: less ice, tanpa gula"
                    className="input-field"
                  />
                </label>

                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-13 items-center gap-1 rounded-full border border-ink/10 bg-white px-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                      className="quantity-button"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="w-7 text-center text-sm font-extrabold">{quantity}</span>
                    <button
                      type="button"
                       onClick={() =>
                         setQuantity((current) => Math.min(product.stock, current + 1))
                       }
                       disabled={quantity >= product.stock}
                      className="quantity-button"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                   <button
                     type="button"
                     onClick={handleAdd}
                     disabled={product.stock <= 0}
                     className="primary-button flex-1 disabled:cursor-not-allowed disabled:opacity-55"
                   >
                    <ShoppingBag className="size-4" />
                     {product.stock <= 0 ? 'Stok habis' : 'Tambah'}
                    <span className="ml-auto opacity-75">{formatCurrency(total)}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
  )
}

function OptionGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-extrabold text-ink">{label}</p>
      <div className="grid grid-cols-2 gap-2">{children}</div>
    </div>
  )
}

function OptionButton({
  active,
  onClick,
  label,
  meta,
}: {
  active: boolean
  onClick: () => void
  label: string
  meta: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-between rounded-2xl border p-3 text-left transition ${
        active
          ? 'border-forest bg-forest/5 text-forest'
          : 'border-ink/8 bg-white text-ink hover:border-ink/20'
      }`}
    >
      <span>
        <span className="block text-xs font-extrabold">{label}</span>
        <span className="mt-0.5 block text-[10px] opacity-60">{meta}</span>
      </span>
      <span
        className={`grid size-5 place-items-center rounded-full ${
          active ? 'bg-forest text-white' : 'border border-ink/10'
        }`}
      >
        {active && <Check className="size-3" strokeWidth={3} />}
      </span>
    </button>
  )
}
