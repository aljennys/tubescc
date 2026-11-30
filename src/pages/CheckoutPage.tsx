import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  Clock3,
  MapPin,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Store,
  Ticket,
  Utensils,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { OrderType, PaymentMethod } from '../types'

export function CheckoutPage() {
  const { cart, subtotal, placeOrder } = useStore()
  const navigate = useNavigate()
  const [orderType, setOrderType] = useState<OrderType>('dine-in')
  const [payment, setPayment] = useState<PaymentMethod>('qris')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const serviceFee = orderType === 'dine-in' ? 3000 : 0
  const total = subtotal + serviceFee
  const valid = name.trim().length >= 2 && phone.replace(/\D/g, '').length >= 9

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (!valid || cart.length === 0 || submitting) return

    setSubmitting(true)
    setSubmitError(null)
    try {
      const order = await placeOrder({
        orderType,
        payment,
        customerName: name,
        phone,
      })
      navigate(payment === 'qris' ? `/payment/${order.code}` : `/order/${order.code}`)
    } catch (error) {
      setSubmitError(errorMessage(error))
      setSubmitting(false)
    }
  }

  if (cart.length === 0) {
    return (
      <section className="page-shell flex min-h-[68svh] flex-col items-center justify-center py-20 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-sage text-forest">
          <ShoppingBag className="size-8" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-ink">
          Belum ada yang dipesan
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-ink-muted">
          Isi keranjangmu dulu dengan racikan Kopi Laju favorit.
        </p>
        <Link to="/menu" className="primary-button mt-6">
          Jelajahi menu <ArrowRight className="size-4" />
        </Link>
      </section>
    )
  }

  return (
    <section className="min-h-[calc(100svh-76px)] border-t border-forest/10 bg-[#eee8dc] py-7 sm:py-10">
      <div className="page-shell">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <Link to="/menu" className="text-link">
            <ArrowLeft className="size-4" />
            Kembali ke menu
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            {['Pilih menu', 'Detail pesanan', 'Pembayaran'].map((step, index) => (
              <div key={step} className="flex items-center gap-2">
                <span
                  className={`grid size-5 place-items-center rounded-full text-[7px] font-bold ${
                    index <= 1
                      ? 'bg-forest text-cream'
                      : 'border border-forest/20 text-ink-muted'
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`text-[8px] font-bold ${
                    index === 1 ? 'text-ink' : 'text-ink-muted'
                  }`}
                >
                  {step}
                </span>
                {index < 2 && <span className="mx-1 h-px w-7 bg-forest/15" />}
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="eyebrow">Order desk · 02</p>
            <h1 className="mt-2 max-w-2xl font-display text-4xl leading-none font-bold tracking-[-0.05em] text-ink sm:text-5xl">
              Pastikan semuanya
              <br />
              sudah pas.
            </h1>
          </div>
          <div className="flex items-center gap-3 border-l border-forest/20 pl-4">
            <Ticket className="size-5 text-lime" />
            <div>
              <p className="text-[8px] font-bold tracking-wider text-ink-muted uppercase">
                Nomor antrean
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-forest">#047</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px] lg:items-start"
        >
          <div className="overflow-hidden rounded-[22px] border border-forest/13 bg-[#fbf7ed]">
            <div className="flex items-center justify-between border-b border-forest/12 bg-[#dbe5d7] px-5 py-4 sm:px-7">
              <div>
                <p className="text-[8px] font-bold tracking-[0.15em] text-forest uppercase">
                  Formulir pesanan
                </p>
                <p className="mt-1 text-[10px] text-ink-muted">
                  Isi tiga bagian singkat di bawah ini.
                </p>
              </div>
              <span className="font-mono text-[9px] text-forest/60">KL / ORDER</span>
            </div>

            <CheckoutRow
              number="01"
              title="Cara menikmati"
              caption="Pilih lokasi pesanan akan diterima."
            >
              <div className="grid grid-cols-2 gap-3">
                <FulfillmentChoice
                  active={orderType === 'dine-in'}
                  onClick={() => setOrderType('dine-in')}
                  icon={Utensils}
                  title="Dine-in"
                  description="Diantar ke meja"
                  code="MEJA"
                />
                <FulfillmentChoice
                  active={orderType === 'takeaway'}
                  onClick={() => setOrderType('takeaway')}
                  icon={Store}
                  title="Takeaway"
                  description="Ambil di counter"
                  code="PICKUP"
                />
              </div>

              <motion.div
                layout
                className="mt-3 flex items-center gap-3 border-l-2 border-lime bg-[#f0eadc] px-4 py-3"
              >
                {orderType === 'dine-in' ? (
                  <MapPin className="size-4 shrink-0 text-forest" />
                ) : (
                  <Clock3 className="size-4 shrink-0 text-forest" />
                )}
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-ink">
                    {orderType === 'dine-in'
                      ? 'Meja 07 sudah terdeteksi'
                      : 'Ambil di counter Kopi Laju'}
                  </p>
                  <p className="mt-0.5 text-[8px] leading-4 text-ink-muted">
                    {orderType === 'dine-in'
                      ? 'Nomor meja berasal dari QR yang kamu scan.'
                      : 'Pesanan siap sekitar 8—12 menit setelah pembayaran.'}
                  </p>
                </div>
                <Check className="size-3.5 text-forest" strokeWidth={2.5} />
              </motion.div>
            </CheckoutRow>

            <CheckoutRow
              number="02"
              title="Nama di pesanan"
              caption="Kami gunakan untuk memanggil dan menampilkan status pesanan."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="field-label">Nama pemesan</span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Nama kamu"
                    className={`input-field ${
                      submitted && name.trim().length < 2 ? 'input-error' : ''
                    }`}
                  />
                  {submitted && name.trim().length < 2 && (
                    <span className="field-error">Nama minimal 2 karakter</span>
                  )}
                </label>
                <label>
                  <span className="field-label">Nomor WhatsApp</span>
                  <div className="relative">
                    <span className="absolute top-1/2 left-4 -translate-y-1/2 border-r border-ink/10 pr-3 text-xs font-bold text-ink">
                      +62
                    </span>
                    <input
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="812 3456 7890"
                      inputMode="tel"
                      className={`input-field pl-[70px] ${
                        submitted && phone.replace(/\D/g, '').length < 9
                          ? 'input-error'
                          : ''
                      }`}
                    />
                  </div>
                  {submitted && phone.replace(/\D/g, '').length < 9 && (
                    <span className="field-error">Masukkan nomor yang valid</span>
                  )}
                </label>
              </div>
            </CheckoutRow>

            <CheckoutRow
              number="03"
              title="Cara bayar"
              caption="Pilih tiket pembayaran yang paling nyaman."
              last
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <PaymentStub
                  active={payment === 'qris'}
                  onClick={() => setPayment('qris')}
                  icon={QrCode}
                  title="QRIS"
                  description="Semua e-wallet & mobile banking"
                  code="QR / 01"
                  meta="Paling cepat"
                />
                <PaymentStub
                  active={payment === 'cash'}
                  onClick={() => setPayment('cash')}
                  icon={Banknote}
                  title="Tunai"
                  description="Bayar langsung di counter"
                  code="CASH / 02"
                />
              </div>
            </CheckoutRow>
          </div>

          <aside className="lg:sticky lg:top-[100px]">
            <div className="checkout-receipt">
              <div className="receipt-tear receipt-tear-top" />
              <div className="bg-[#fffdf7] px-5 py-5 sm:px-7">
                <div className="flex items-start justify-between border-b border-dashed border-ink/20 pb-5">
                  <div>
                    <p className="font-display text-xl font-bold tracking-[-0.03em] text-ink">
                      kopilaju.
                    </p>
                    <p className="mt-1 font-mono text-[7px] tracking-[0.12em] text-ink-muted uppercase">
                      Order receipt / #047
                    </p>
                  </div>
                  <div className="text-right font-mono text-[7px] leading-4 text-ink-muted">
                    <p>25 NOV 2026</p>
                    <p>MEJA 07</p>
                  </div>
                </div>

                <div className="py-5">
                  <div className="mb-3 grid grid-cols-[28px_1fr_auto] gap-2 font-mono text-[7px] tracking-wider text-ink-muted uppercase">
                    <span>Qty</span>
                    <span>Item</span>
                    <span>Jumlah</span>
                  </div>
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="grid grid-cols-[28px_1fr_auto] items-start gap-2"
                      >
                        <span className="font-mono text-[10px] font-bold text-ink">
                          {String(item.quantity).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10px] font-bold text-ink">
                            {item.product.shortName}
                          </span>
                          <span className="mt-0.5 block text-[8px] text-ink-muted">
                            {item.size} ·{' '}
                            {item.temperature === 'Ice' ? 'Dingin' : 'Panas'}
                          </span>
                        </span>
                        <span className="font-mono text-[9px] font-bold text-ink">
                          {formatCurrency(item.unitPrice * item.quantity).replace('Rp', '')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-dashed border-ink/20 pt-4 font-mono text-[9px]">
                  <PriceRow label="Subtotal" value={subtotal} />
                  <PriceRow label="Layanan" value={serviceFee} />
                </div>

                <div className="my-5 flex items-end justify-between border-y-2 border-ink py-4">
                  <div>
                    <p className="font-mono text-[7px] font-bold tracking-[0.15em] text-ink-muted uppercase">
                      Total bayar
                    </p>
                    <p className="mt-1 text-[8px] text-ink-muted">
                      {payment === 'qris' ? 'QRIS' : 'Tunai di counter'}
                    </p>
                  </div>
                  <p className="font-display text-2xl font-bold tracking-[-0.04em] text-forest">
                    {formatCurrency(total)}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-13 w-full items-center justify-between rounded-[10px] bg-lime px-5 text-[11px] font-bold text-white shadow-[0_8px_20px_rgba(216,118,66,0.2)] transition hover:-translate-y-0.5 hover:bg-[#c96738]"
                >
                  <span>
                    {submitting
                      ? 'Menyimpan pesanan...'
                      : payment === 'qris'
                        ? 'Terbitkan tiket QRIS'
                        : 'Kirim ke counter'}
                  </span>
                  <ArrowRight className="size-4" />
                </button>
                {submitError && (
                  <p className="mt-3 text-center text-[9px] font-semibold text-red-600">
                    {submitError}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-center gap-1.5 text-[8px] text-ink-muted">
                  <ShieldCheck className="size-3.5 text-forest" />
                  Data pesanan dan pembayaran terlindungi
                </div>

                <div className="mt-6 text-center font-mono text-[7px] leading-4 tracking-[0.08em] text-ink-muted uppercase">
                  <p>Terima kasih sudah melaju bersama kami</p>
                  <p>••• 047 •••</p>
                </div>
              </div>
              <div className="receipt-tear receipt-tear-bottom" />
            </div>
          </aside>
        </form>
      </div>
    </section>
  )
}

function CheckoutRow({
  number,
  title,
  caption,
  children,
  last = false,
}: {
  number: string
  title: string
  caption: string
  children: React.ReactNode
  last?: boolean
}) {
  return (
    <section
      className={`grid sm:grid-cols-[82px_minmax(0,1fr)] ${
        last ? '' : 'border-b border-forest/12'
      }`}
    >
      <div className="flex items-center gap-3 border-b border-forest/10 px-5 py-4 sm:block sm:border-r sm:border-b-0 sm:px-5 sm:py-7">
        <span className="font-mono text-[10px] font-bold text-lime">{number}</span>
        <span className="h-px flex-1 bg-forest/15 sm:mt-3 sm:block sm:w-full" />
      </div>
      <div className="px-5 py-5 sm:px-7 sm:py-7">
        <div className="mb-5">
          <h2 className="font-display text-lg font-bold tracking-[-0.025em] text-ink">
            {title}
          </h2>
          <p className="mt-1 text-[9px] leading-4 text-ink-muted">{caption}</p>
        </div>
        {children}
      </div>
    </section>
  )
}

function FulfillmentChoice({
  active,
  onClick,
  icon: Icon,
  title,
  description,
  code,
}: {
  active: boolean
  onClick: () => void
  icon: typeof Store
  title: string
  description: string
  code: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative min-h-24 overflow-hidden border p-4 text-left transition ${
        active
          ? 'border-forest bg-forest text-cream'
          : 'border-forest/15 bg-[#fffdf7] text-ink hover:border-forest/35'
      }`}
    >
      <span className="flex items-start justify-between">
        <Icon className={`size-5 ${active ? 'text-[#f3b189]' : 'text-forest'}`} />
        <span
          className={`font-mono text-[7px] tracking-wider ${
            active ? 'text-cream/50' : 'text-ink-muted'
          }`}
        >
          {code}
        </span>
      </span>
      <span className="mt-5 block text-[11px] font-bold">{title}</span>
      <span
        className={`mt-0.5 block text-[8px] ${
          active ? 'text-cream/55' : 'text-ink-muted'
        }`}
      >
        {description}
      </span>
      {active && (
        <span className="absolute right-3 bottom-3 grid size-4 place-items-center rounded-full bg-[#f3b189] text-forest">
          <Check className="size-2.5" strokeWidth={3} />
        </span>
      )}
    </button>
  )
}

function PaymentStub({
  active,
  onClick,
  icon: Icon,
  title,
  description,
  code,
  meta,
}: {
  active: boolean
  onClick: () => void
  icon: typeof QrCode
  title: string
  description: string
  code: string
  meta?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`payment-stub group relative min-h-[132px] overflow-hidden border text-left transition ${
        active
          ? 'border-forest bg-forest text-cream shadow-[0_10px_24px_rgba(65,106,82,0.14)]'
          : 'border-forest/15 bg-[#fffdf7] text-ink hover:border-forest/40'
      }`}
    >
      <span
        className={`absolute inset-y-0 left-0 flex w-14 items-center justify-center border-r border-dashed ${
          active ? 'border-cream/20' : 'border-forest/15'
        }`}
      >
        <Icon className={`size-5 ${active ? 'text-[#f3b189]' : 'text-forest'}`} />
      </span>
      <span className="block py-4 pr-4 pl-[72px]">
        <span
          className={`font-mono text-[7px] tracking-[0.12em] ${
            active ? 'text-cream/45' : 'text-ink-muted'
          }`}
        >
          {code}
        </span>
        <span className="mt-4 flex items-center gap-2">
          <span className="font-display text-lg font-bold">{title}</span>
          {meta && (
            <span
              className={`px-1.5 py-1 text-[6px] font-bold tracking-wider uppercase ${
                active ? 'bg-[#f3b189] text-forest' : 'bg-sage text-forest'
              }`}
            >
              {meta}
            </span>
          )}
        </span>
        <span
          className={`mt-1 block max-w-[150px] text-[8px] leading-4 ${
            active ? 'text-cream/55' : 'text-ink-muted'
          }`}
        >
          {description}
        </span>
      </span>
      <span
        className={`absolute top-3 right-3 grid size-4 place-items-center rounded-full ${
          active ? 'bg-[#f3b189] text-forest' : 'border border-forest/20'
        }`}
      >
        {active && <Check className="size-2.5" strokeWidth={3} />}
      </span>
      <span className="absolute top-1/2 -left-2 size-4 -translate-y-1/2 rounded-full bg-[#fbf7ed]" />
      <span className="absolute top-1/2 -right-2 size-4 -translate-y-1/2 rounded-full bg-[#fbf7ed]" />
    </button>
  )
}

function PriceRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-ink-muted">
      <span>{label}</span>
      <span className="font-bold text-ink">
        {value === 0 ? 'Gratis' : formatCurrency(value)}
      </span>
    </div>
  )
}
