import { motion } from 'motion/react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChefHat,
  Clock3,
  Coffee,
  MapPin,
  ReceiptText,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { api, errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { PlacedOrder } from '../types'

export function OrderPage() {
  const { code = '' } = useParams()
  const { lastOrder } = useStore()
  const [order, setOrder] = useState<PlacedOrder | null>(
    lastOrder?.code === code ? lastOrder : null,
  )
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const loadOrder = async () => {
      try {
        const result = await api.orders.get(code)
        if (active) {
          setOrder(result)
          setLoadError(null)
        }
      } catch (error) {
        if (active) setLoadError(errorMessage(error))
      }
    }
    void loadOrder()
    const timer = window.setInterval(() => void loadOrder(), 5000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [code])

  const isCash = order?.payment === 'cash'
  const isPaid = order?.paymentStatus === 'paid'
  const status = order?.status ?? 'new'

  const steps = [
    {
      icon: isCash ? Clock3 : Check,
      title: isCash ? 'Menunggu pembayaran tunai' : 'Pembayaran berhasil',
      description: isCash ? 'Tunjukkan kode pesanan ke kasir' : 'QRIS telah dikonfirmasi',
      complete: isPaid,
      active: !isPaid,
    },
    {
      icon: ChefHat,
      title: 'Sedang diracik',
      description: 'Barista akan segera menyiapkan pesananmu',
      complete: status === 'ready' || status === 'completed',
      active: isPaid && (status === 'new' || status === 'processing'),
    },
    {
      icon: Coffee,
      title: 'Siap dinikmati',
      description: 'Kami akan memanggil nama atau nomor pesanan',
      complete: status === 'completed',
      active: status === 'ready',
    },
  ]

  return (
    <section className="min-h-[calc(100svh-72px)] bg-sage py-8 sm:py-14">
      <div className="mx-auto w-[min(100%-32px,670px)]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-[30px] bg-white shadow-[0_30px_90px_rgba(23,35,29,0.1)]"
        >
          <div className="relative overflow-hidden bg-forest px-6 py-9 text-center text-cream sm:px-10">
            <div className="absolute -top-16 -right-12 size-44 rounded-full border-[25px] border-lime/8" />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.15 }}
              className="mx-auto grid size-14 place-items-center rounded-full bg-lime text-ink"
            >
              {isCash ? <ReceiptText className="size-6" /> : <CheckCircle2 className="size-6" />}
            </motion.div>
            <p className="mt-4 text-[10px] font-bold tracking-[0.15em] text-lime uppercase">
              {isCash ? 'Pesanan berhasil dibuat' : 'Pembayaran berhasil'}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
              {isCash ? 'Yuk, bayar di kasir' : 'Kopimu segera melaju!'}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-cream/55">
              {isCash
                ? 'Pesanan akan mulai diracik setelah pembayaran tunai dikonfirmasi.'
                : 'Duduk santai. Barista kami sedang menerima pesananmu.'}
            </p>
          </div>

          <div className="p-6 sm:p-9">
            <div className="flex items-center justify-between rounded-[20px] bg-sage p-4 sm:p-5">
              <div>
                <p className="text-[9px] font-bold tracking-widest text-ink-muted uppercase">
                  Nomor pesanan
                </p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight text-forest">
                  #{code}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-bold tracking-widest text-ink-muted uppercase">
                  Estimasi siap
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">8—12 menit</p>
              </div>
            </div>

            <div className="mt-8">
              {steps.map((step, index) => (
                <div key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
                  {index < steps.length - 1 && (
                    <span
                      className={`absolute top-9 left-[17px] h-[calc(100%-24px)] w-px ${
                        step.complete ? 'bg-forest' : 'bg-ink/10'
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full ${
                      step.complete
                        ? 'bg-forest text-lime'
                        : step.active
                          ? 'bg-lime text-ink ring-4 ring-lime/20'
                          : 'bg-sage text-ink-muted'
                    }`}
                  >
                    <step.icon className={`size-4 ${step.active ? 'animate-pulse' : ''}`} />
                  </span>
                  <div className="pt-0.5">
                    <p className={`text-xs font-extrabold ${step.active || step.complete ? 'text-ink' : 'text-ink/35'}`}>
                      {step.title}
                    </p>
                    <p className={`mt-1 text-[10px] ${step.active || step.complete ? 'text-ink-muted' : 'text-ink/25'}`}>
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-dashed border-ink/12 pt-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-ink">
                  <MapPin className="size-4 text-forest" />
                   {order?.table ?? 'Takeaway · Ambil di kasir'}
                </span>
                <span className="text-sm font-extrabold text-ink">
                   {formatCurrency(order?.total ?? 0)}
                </span>
              </div>
            </div>
            {loadError && (
              <p className="mt-4 text-center text-[9px] font-semibold text-red-600">
                {loadError}
              </p>
            )}

            <div className="mt-7 grid gap-2 sm:grid-cols-2">
              <Link to="/menu" className="secondary-button justify-center">
                Pesan lagi
              </Link>
              <Link to="/pos" className="primary-button justify-center">
                Lihat di demo POS <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </motion.div>
        <p className="mt-4 text-center text-[9px] text-ink-muted">
          Halaman diperbarui otomatis · Jangan tutup sampai pesanan selesai
        </p>
      </div>
    </section>
  )
}
