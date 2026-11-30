import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatCurrency } from '../lib/format'

export function CartDrawer() {
  const {
    cart,
    subtotal,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore()

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.button
            type="button"
            aria-label="Tutup keranjang"
            className="fixed inset-0 z-[60] bg-ink/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Keranjang pesanan"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 z-[61] flex h-full w-full max-w-[440px] flex-col bg-cream shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ink/8 px-5 py-5 sm:px-7">
              <div>
                <p className="eyebrow">Pesanan kamu</p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-ink">
                  Keranjang <span className="font-serif font-normal italic">laju</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="icon-button bg-white"
                aria-label="Tutup"
              >
                <X className="size-[18px]" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="grid size-20 place-items-center rounded-full bg-sage">
                  <ShoppingBag className="size-8 text-forest" />
                </div>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-ink">
                  Masih kosong, nih
                </h3>
                <p className="mt-2 max-w-[260px] text-sm leading-6 text-ink-muted">
                  Pilih kopi favoritmu dan kami akan menyiapkannya secepat mungkin.
                </p>
                <Link
                  to="/menu"
                  onClick={() => setCartOpen(false)}
                  className="primary-button mt-6"
                >
                  Lihat menu
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5 sm:px-7">
                  {cart.map((item) => (
                    <motion.div
                      layout
                      key={item.key}
                      className="flex gap-3 rounded-[20px] border border-ink/7 bg-white p-3"
                    >
                      <img
                        src={item.product.image}
                        alt=""
                        className="size-[76px] shrink-0 rounded-[15px] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="truncate text-sm font-extrabold text-ink">
                              {item.product.shortName}
                            </h3>
                            <p className="mt-0.5 text-[10px] text-ink-muted">
                              {item.size} · {item.temperature === 'Ice' ? 'Dingin' : 'Panas'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            className="text-ink-muted transition hover:text-red-500"
                            aria-label={`Hapus ${item.product.name}`}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-1 rounded-full bg-sage p-0.5">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="grid size-6 place-items-center rounded-full bg-white text-ink"
                              aria-label="Kurangi"
                            >
                              <Minus className="size-3" />
                            </button>
                            <span className="w-5 text-center text-[11px] font-extrabold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="grid size-6 place-items-center rounded-full bg-forest text-white"
                              aria-label="Tambah"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>
                          <p className="text-xs font-extrabold text-ink">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="border-t border-ink/8 bg-white px-5 py-5 sm:px-7">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm text-ink-muted">Subtotal</span>
                    <span className="text-xl font-extrabold tracking-tight text-ink">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="primary-button w-full justify-center py-4"
                  >
                    Lanjut checkout
                    <ArrowRight className="size-4" />
                  </Link>
                  <p className="mt-3 text-center text-[10px] text-ink-muted">
                    Harga sudah termasuk pajak · Siap dalam ±10 menit
                  </p>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
