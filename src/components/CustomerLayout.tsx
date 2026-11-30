import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, X } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { CartDrawer } from './CartDrawer'
import { CustomerNavbar } from './CustomerNavbar'

export function CustomerLayout() {
  const location = useLocation()
  const { toast, dismissToast } = useStore()
  const isHome = location.pathname === '/'

  return (
    <div id="top" className="min-h-screen bg-cream">
      {!isHome && <CustomerNavbar />}
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Outlet />
      </motion.main>
      <CartDrawer />
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 rounded-full bg-ink px-4 py-3 text-xs font-bold whitespace-nowrap text-cream shadow-2xl sm:bottom-7"
          >
            <CheckCircle2 className="size-4 text-lime" />
            {toast}
            <button type="button" onClick={dismissToast} aria-label="Tutup notifikasi">
              <X className="size-3.5 text-cream/50" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
