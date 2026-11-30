import { motion } from 'motion/react'
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Copy,
  LoaderCircle,
  ScanLine,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { api, errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { PlacedOrder } from '../types'

export function PaymentPage() {
  const { code = '' } = useParams()
  const { lastOrder } = useStore()
  const navigate = useNavigate()
  const [order, setOrder] = useState<PlacedOrder | null>(
    lastOrder?.code === code ? lastOrder : null,
  )
  const [seconds, setSeconds] = useState(15 * 60)
  const [checking, setChecking] = useState(false)
  const [copied, setCopied] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api.orders
      .get(code)
      .then((result) => {
        if (!active) return
        setOrder(result)
        if (result.paymentDetails?.expiresAt) {
          setSeconds(
            Math.max(
              0,
              Math.floor(
                (new Date(result.paymentDetails.expiresAt).getTime() - Date.now()) / 1000,
              ),
            ),
          )
        }
      })
      .catch((error) => {
        if (active) setPaymentError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [code])

  useEffect(() => {
    const timer = window.setInterval(
      () => setSeconds((current) => Math.max(0, current - 1)),
      1000,
    )
    return () => window.clearInterval(timer)
  }, [])

  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')
  const remainingSeconds = (seconds % 60).toString().padStart(2, '0')
  const total = order?.total ?? 0
  const ticketNumber = code.split('-').at(-1) ?? '047'

  const simulatePayment = async () => {
    setChecking(true)
    setPaymentError(null)
    try {
      await api.orders.confirmPayment(code)
      navigate(`/order/${code}`)
    } catch (error) {
      setPaymentError(errorMessage(error))
      setChecking(false)
    }
  }

  const copyAmount = () => {
    void navigator.clipboard?.writeText(String(total))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <section className="payment-stage relative min-h-[calc(100svh-76px)] overflow-hidden bg-[#dbe5d7] py-7 sm:py-10">
      <div className="absolute -top-28 -right-24 size-80 rounded-full border-[44px] border-white/18" />
      <div className="absolute -bottom-40 -left-24 size-96 rounded-full border-[55px] border-forest/5" />

      <div className="page-shell relative">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/checkout" className="text-link">
            <ArrowLeft className="size-4" />
            Ubah pesanan
          </Link>
          <div className="flex items-center gap-2 text-[8px] font-bold tracking-[0.12em] text-forest uppercase">
            <span className="size-1.5 animate-pulse rounded-full bg-lime" />
            Menunggu pembayaran
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[330px_minmax(0,1fr)]">
          <aside className="self-start xl:sticky xl:top-[100px]">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="eyebrow">Tiket pesanan</p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.04em]">
                  Yang akan diracik
                </h2>
              </div>
              <span className="font-mono text-[8px] text-ink-muted">#{ticketNumber}</span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.45 }}
              className="checkout-receipt"
            >
              <div className="receipt-tear receipt-tear-top" />
              <div className="bg-[#fffdf7] px-6 py-5">
                <div className="flex items-start justify-between border-b border-dashed border-ink/20 pb-4">
                  <div>
                    <p className="font-display text-xl font-bold">kopilaju.</p>
                    <p className="mt-1 font-mono text-[6px] tracking-[0.15em] text-ink-muted uppercase">
                      Brew ticket
                    </p>
                  </div>
                  <div className="text-right font-mono text-[7px] leading-4 text-ink-muted">
                    <p>{order?.table ?? 'TAKEAWAY'}</p>
                    <p>NO. {ticketNumber}</p>
                  </div>
                </div>

                <div className="space-y-4 py-5">
                  {order?.items.length ? (
                    order.items.map((item) => (
                      <div
                        key={item.key}
                        className="grid grid-cols-[24px_1fr_auto] items-start gap-2"
                      >
                        <span className="font-mono text-[9px] font-bold">
                          {String(item.quantity).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[9px] font-bold text-ink">
                            {item.product.shortName}
                          </span>
                          <span className="mt-0.5 block text-[7px] text-ink-muted">
                            {item.size} / {item.temperature === 'Ice' ? 'ICE' : 'HOT'}
                          </span>
                        </span>
                        <span className="font-mono text-[8px] font-bold">
                          {formatCurrency(item.unitPrice * item.quantity).replace('Rp', '')}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="grid grid-cols-[24px_1fr_auto] gap-2">
                      <span className="font-mono text-[9px] font-bold">01</span>
                      <span className="text-[9px] font-bold">Pesanan Kopi Laju</span>
                      <span className="font-mono text-[8px] font-bold">
                        {formatCurrency(total).replace('Rp', '')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="border-t border-dashed border-ink/20 pt-4">
                  <div className="flex items-center justify-between text-[8px] text-ink-muted">
                    <span>Subtotal + layanan</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                  <div className="mt-4 flex items-end justify-between border-y-2 border-ink py-3">
                    <span className="font-mono text-[7px] font-bold tracking-widest uppercase">
                      Total
                    </span>
                    <span className="font-display text-2xl font-bold text-forest">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                <div className="pt-5 text-center font-mono text-[6px] leading-4 tracking-[0.1em] text-ink-muted uppercase">
                  <p>Belum masuk antrean racik</p>
                  <p>Bayar dahulu · terima kasih</p>
                </div>
              </div>
              <div className="receipt-tear receipt-tear-bottom" />
            </motion.div>

            <p className="mt-4 border-l-2 border-lime pl-3 text-[8px] leading-4 text-forest/75">
              Tiket ini otomatis masuk ke barista setelah pembayaran terkonfirmasi.
            </p>
          </aside>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="relative overflow-hidden rounded-[28px] bg-[#263c30] text-cream shadow-[0_30px_80px_rgba(32,55,40,0.18)]"
          >
            <div className="absolute top-0 bottom-0 left-0 hidden w-8 items-center justify-center bg-lime md:flex">
              <span className="-rotate-90 text-[7px] font-bold tracking-[0.28em] whitespace-nowrap text-white uppercase">
                Quick pay · Kopi Laju
              </span>
            </div>
            <div className="payment-grid absolute inset-0 opacity-[0.05]" />

            <header className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/12 px-6 py-5 md:pl-14 lg:px-8 lg:pl-16">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full border border-cream/20 text-[#f3b189]">
                  <ScanLine className="size-4" />
                </span>
                <div>
                  <p className="text-[8px] font-bold tracking-[0.17em] text-cream/45 uppercase">
                    QR counter
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold">QRIS · pembayaran instan</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-[10px] border border-white/12 bg-black/10 px-3 py-2">
                <Clock3 className="size-3.5 text-[#f3b189]" />
                <div>
                  <p className="text-[6px] tracking-wider text-cream/40 uppercase">
                    Berlaku selama
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold tracking-[0.12em] text-cream">
                    {minutes}:{remainingSeconds}
                  </p>
                </div>
              </div>
            </header>

            <div className="relative grid md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_390px]">
              <div className="px-6 py-8 md:py-10 md:pr-7 md:pl-14 lg:px-12 lg:pl-16">
                <p className="text-[8px] font-bold tracking-[0.18em] text-[#f3b189] uppercase">
                  Satu scan, langsung diracik
                </p>
                <h1 className="mt-3 max-w-md font-display text-4xl leading-[0.98] font-bold tracking-[-0.045em] sm:text-5xl">
                  Arahkan kamera.
                  <br />
                  Kopimu melaju.
                </h1>
                <p className="mt-4 max-w-md text-[10px] leading-5 text-cream/55">
                  Gunakan aplikasi bank atau dompet digital apa pun yang mendukung
                  QRIS. Nominal sudah terisi otomatis.
                </p>

                <div className="mt-8 border-y border-white/12 py-5">
                  <p className="text-[7px] font-bold tracking-[0.15em] text-cream/40 uppercase">
                    Nominal pembayaran
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <p className="font-display text-3xl font-bold tracking-[-0.04em] text-[#f4c3a4] sm:text-4xl">
                      {formatCurrency(total)}
                    </p>
                    <button
                      type="button"
                      onClick={copyAmount}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[7px] font-bold text-cream/65 transition hover:border-[#f3b189] hover:text-[#f3b189]"
                    >
                      {copied ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      {copied ? 'Tersalin' : 'Salin nominal'}
                    </button>
                  </div>
                </div>

                <ol className="mt-7 space-y-4">
                  {[
                    ['Buka kamera pembayaran', 'Pilih menu scan QRIS di aplikasi pilihanmu.'],
                    ['Scan tiket QR', 'Periksa nama Kopi Laju dan nominal pembayaran.'],
                    ['Tunggu konfirmasi', 'Halaman pesanan akan terbuka otomatis.'],
                  ].map(([title, description], index) => (
                    <li key={title} className="flex gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-[#f3b189]/35 font-mono text-[7px] font-bold text-[#f3b189]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>
                        <span className="block text-[9px] font-bold text-cream">
                          {title}
                        </span>
                        <span className="mt-0.5 block text-[8px] leading-4 text-cream/45">
                          {description}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="relative flex items-center justify-center border-t border-white/12 bg-[#d3dfcf] p-6 md:border-t-0 md:border-l md:p-7">
                <div className="absolute top-5 right-5 font-mono text-[7px] tracking-[0.16em] text-forest/45">
                  STAMP / {ticketNumber}
                </div>
                <div className="qris-slip relative w-full max-w-[300px] bg-[#fffdf7] px-6 py-7 text-center text-ink shadow-[0_18px_45px_rgba(34,54,39,0.18)]">
                  <span className="absolute top-3 left-3 size-4 border-t-2 border-l-2 border-lime" />
                  <span className="absolute top-3 right-3 size-4 border-t-2 border-r-2 border-lime" />
                  <span className="absolute right-3 bottom-3 size-4 border-r-2 border-b-2 border-lime" />
                  <span className="absolute bottom-3 left-3 size-4 border-b-2 border-l-2 border-lime" />

                  <div className="flex items-start justify-between border-b border-dashed border-ink/20 pb-4 text-left">
                    <div>
                      <p className="font-display text-lg font-bold">kopilaju.</p>
                      <p className="mt-0.5 font-mono text-[6px] tracking-widest text-ink-muted uppercase">
                        Payment stamp
                      </p>
                    </div>
                    <div className="rounded-[5px] bg-ink px-2 py-1 font-mono text-[7px] font-bold text-cream">
                      QRIS
                    </div>
                  </div>

                  <div className="mx-auto mt-5 w-fit border-2 border-ink bg-white p-2">
                    <QRCodeSVG
                      value={`kopilaju://prototype/payment/${code}/${total}`}
                      size={184}
                      bgColor="#FFFFFF"
                      fgColor="#20231F"
                      level="H"
                      marginSize={1}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-2 font-mono text-[7px] font-bold tracking-[0.13em] text-ink uppercase">
                    <span className="size-1.5 rounded-full bg-lime" />
                    Scan untuk membayar
                  </div>
                  <p className="mt-2 font-mono text-[6px] text-ink-muted">
                    REF. {code} · SATU KALI PAKAI
                  </p>
                </div>
              </div>
            </div>

            <footer className="relative grid border-t border-white/12 md:grid-cols-[1fr_auto]">
              <div className="flex items-center gap-2 px-6 py-4 text-[8px] text-cream/45 md:pl-14 lg:pl-16">
                <ShieldCheck className="size-3.5 text-[#f3b189]" />
                QR prototype · tidak menerima pembayaran nyata
              </div>
              <button
                type="button"
                onClick={simulatePayment}
                disabled={checking}
                className="flex min-h-16 items-center justify-center gap-2 bg-lime px-7 text-[10px] font-bold text-white transition hover:bg-[#c96738] disabled:cursor-wait disabled:opacity-70"
              >
                {checking ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Memeriksa pembayaran
                  </>
                ) : (
                  <>
                    <Smartphone className="size-4" />
                    Simulasikan pembayaran
                  </>
                )}
              </button>
              {paymentError && (
                <p className="px-6 py-3 text-center text-[9px] font-semibold text-[#f4c3a4] md:col-span-2">
                  {paymentError}
                </p>
              )}
            </footer>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
