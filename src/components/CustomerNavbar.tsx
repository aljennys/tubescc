import { AnimatePresence, motion } from 'motion/react'
import { Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { Logo } from './Logo'

const navItems = [
  { label: 'Menu', to: '/menu' },
  { label: 'Tentang kami', to: '/#cerita' },
  { label: 'Cara pesan', to: '/#cara-pesan' },
  { label: 'Lokasi', to: '/#lokasi' },
]

export function CustomerNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { cartCount, setCartOpen } = useStore()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? 'border-black/6 bg-cream/90 shadow-[0_8px_30px_rgba(48,61,46,0.06)] backdrop-blur-xl'
            : 'border-transparent bg-cream'
        }`}
      >
        <div className="page-shell flex h-[76px] items-center justify-between">
          <Logo />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigasi utama">
            {navItems.map((item) =>
              item.to.includes('#') ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className="nav-link"
                >
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'nav-link-active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/pos"
              className="hidden rounded-[10px] border border-ink/10 px-4 py-2.5 text-[11px] font-bold text-ink transition hover:border-forest/40 hover:bg-white md:inline-flex"
            >
              Demo POS
            </Link>
            <Link
              to="/menu"
              className="hidden rounded-[10px] bg-lime px-4 py-2.5 text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(216,118,66,0.22)] transition hover:-translate-y-0.5 hover:bg-[#c96738] sm:inline-flex"
            >
              Pesan sekarang
            </Link>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `icon-button hidden sm:grid ${isActive ? 'bg-sage text-forest' : ''}`
              }
              aria-label="Profil pelanggan"
            >
              <UserRound className="size-[18px]" />
            </NavLink>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="icon-button relative"
              aria-label={`Buka keranjang, ${cartCount} item`}
            >
              <ShoppingBag className="size-[18px]" />
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-lime text-[10px] font-extrabold text-ink ring-2 ring-cream"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((current) => !current)}
              className="icon-button lg:hidden"
              aria-label="Buka menu navigasi"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-x-3 top-[84px] z-50 overflow-hidden rounded-[20px] border border-forest/10 bg-[#f7f1e5] p-3 shadow-2xl lg:hidden"
          >
            <nav className="flex flex-col">
              {navItems.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <Link
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold text-ink hover:bg-sage/60"
                  >
                    {item.label}
                    <span className="text-forest">↗</span>
                  </Link>
                </motion.div>
              ))}
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-between rounded-xl border border-forest/10 bg-white/50 px-4 py-3.5 text-sm font-semibold text-ink"
              >
                Profil saya
                <UserRound className="size-4 text-forest" />
              </Link>
              <Link
                to="/pos"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-xl bg-lime px-4 py-3.5 text-center text-sm font-bold text-white"
              >
                Buka demo POS
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
