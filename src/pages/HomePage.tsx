import { motion } from 'motion/react'
import {
  ArrowRight,
  Clock3,
  Coffee,
  Flame,
  Heart,
  Leaf,
  MapPin,
  QrCode,
  ShoppingBag,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { ProductModal } from '../components/ProductModal'
import { useStore } from '../context/StoreContext'
import { formatCurrency } from '../lib/format'
import type { Product } from '../types'

export function HomePage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const { cartCount, setCartOpen, products } = useStore()
  const popularProducts = ['laju-signature', 'matcha-cloud', 'americano']
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product))
  const recommendedProducts = ['butter-croissant', 'pain-au-chocolat', 'choco-sprint']
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is Product => Boolean(product))

  return (
    <>
      <div className="bg-[#b7c9b3] px-2 py-3 sm:px-4 sm:py-5">
        <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[24px] border border-white/45 bg-cream shadow-[0_20px_60px_rgba(54,76,57,0.12)] sm:rounded-[30px]">
          <header className="relative z-30 flex h-[86px] items-center justify-between px-6 sm:px-10 lg:px-12">
            <div className="flex items-center gap-3">
              <Logo />
              <span className="hidden border-l border-forest/20 pl-3 text-[8px] leading-3.5 text-ink-muted xl:block">
                specialty coffee
                <br />
                & fresh pastry
              </span>
            </div>
            <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-4 md:flex lg:gap-7" aria-label="Navigasi beranda">
              <Link to="/menu" className="home-nav-link">Menu</Link>
              <a href="#cerita" className="home-nav-link">Tentang</a>
              <a href="#popular" className="home-nav-link">Favorit</a>
              <a href="#cara-pesan" className="home-nav-link">Cara pesan</a>
              <a href="#lokasi-home" className="home-nav-link">Kontak</a>
            </nav>
            {cartCount > 0 ? (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="rounded-[11px] bg-lime px-4 py-3 text-[10px] font-bold text-white shadow-[0_5px_12px_rgba(216,118,66,0.22)] transition hover:-translate-y-0.5 hover:bg-[#c96738] sm:px-5"
              >
                Keranjang · {cartCount}
              </button>
            ) : (
              <Link
                to="/menu"
                className="rounded-[11px] bg-lime px-4 py-3 text-[10px] font-bold text-white shadow-[0_5px_12px_rgba(216,118,66,0.22)] transition hover:-translate-y-0.5 hover:bg-[#c96738] sm:px-5"
              >
                Pesan sekarang
              </Link>
            )}
          </header>

          <section className="relative grid min-h-[520px] items-center gap-5 overflow-hidden px-6 pt-5 pb-12 sm:px-10 md:grid-cols-[0.68fr_1.32fr] md:px-12 md:pt-0 lg:px-12">
            <div className="absolute -top-32 left-[34%] h-72 w-56 rotate-[22deg] rounded-[50%] bg-[#c8d7c2]/75" />
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="relative z-10 max-w-[430px]"
            >
              <p className="mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-forest uppercase">
                <span className="h-px w-7 bg-forest/50" />
                Specialty coffee · Bandung
              </p>
              <h1 className="font-display text-[2.55rem] leading-[1.02] font-bold tracking-[-0.052em] text-ink sm:text-[2.7rem] lg:text-[3.1rem] xl:text-[3.45rem]">
                <span className="block whitespace-nowrap">Kopi yang bikin</span>
                <span className="block whitespace-nowrap">jatuh hati sejak</span>
                <span className="block whitespace-nowrap text-forest">tegukan pertama.</span>
              </h1>
              <p className="mt-6 max-w-[390px] text-sm leading-6 text-ink-muted">
                Biji pilihan, racikan segar, dan cara pesan yang mudah—untuk hari
                yang terus bergerak.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/menu" className="hero-primary-button">
                  Lihat menu
                  <ArrowRight className="size-4" />
                </Link>
                <a href="#cerita" className="hero-secondary-button">
                  Cerita kami
                </a>
              </div>

              <div className="mt-9 grid max-w-md grid-cols-3 gap-3">
                {[
                  { icon: Leaf, label: 'Biji pilihan' },
                  { icon: Heart, label: 'Diracik hati' },
                  { icon: Coffee, label: 'Siap tiap hari' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#dce6d8] text-forest">
                      <item.icon className="size-4" strokeWidth={1.7} />
                    </span>
                    <span className="text-[9px] leading-4 font-semibold text-ink/70">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="relative z-10 min-h-[350px] md:h-[455px]"
            >
              <div className="absolute inset-[0_0_0_5%] overflow-hidden rounded-[38%_16%_22%_12%/24%_16%_25%_18%] bg-[#99b09a] shadow-[0_16px_35px_rgba(51,77,54,0.16)]">
                <img
                  src="/images/kopi-susu.jpg"
                  alt="Secangkir latte Kopi Laju"
                  className="size-full object-cover"
                />
                <div className="absolute inset-0 bg-[#6d846d]/10" />
              </div>
              <div className="absolute -bottom-1 left-0 w-[38%] overflow-hidden rounded-[42%_22%_38%_20%] border-[7px] border-cream bg-white shadow-xl sm:w-[31%]">
                <img
                  src="/images/croissant.jpg"
                  alt="Croissant segar"
                  className="aspect-square w-full object-cover"
                />
              </div>
              <div className="absolute right-2 bottom-5 rounded-[16px] border border-forest/10 bg-cream/95 px-4 py-3 text-center shadow-lg backdrop-blur">
                <Leaf className="mx-auto size-5 text-forest" />
                <p className="mt-1 text-sm font-bold text-forest">100%</p>
                <p className="text-[8px] font-semibold tracking-wide text-ink-muted uppercase">
                  Arabika lokal
                </p>
              </div>
            </motion.div>
          </section>

          <div className="relative -mt-8 h-14 overflow-hidden">
            <svg
              viewBox="0 0 1280 90"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full"
              aria-hidden="true"
            >
              <path
                d="M0 54 C150 4 260 80 420 42 C560 9 680 68 830 38 C995 5 1100 62 1280 25 L1280 90 L0 90 Z"
                fill="#D7E1D2"
              />
              <path
                d="M0 68 C190 24 280 92 455 56 C625 22 720 80 900 50 C1060 24 1150 74 1280 48 L1280 90 L0 90 Z"
                fill="#F6F0E4"
              />
            </svg>
          </div>

          <section className="relative px-6 pt-7 pb-11 sm:px-10 lg:px-12">
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Leaf,
                  title: 'Biji terpilih',
                  text: 'Bekerja langsung dengan petani dan roastery lokal.',
                },
                {
                  icon: Flame,
                  title: 'Sangrai segar',
                  text: 'Dipanggang dalam batch kecil setiap minggu.',
                },
                {
                  icon: UserRound,
                  title: 'Barista terlatih',
                  text: 'Setiap cangkir dibuat teliti, bukan terburu-buru.',
                },
                {
                  icon: Coffee,
                  title: 'Ruang yang nyaman',
                  text: 'Untuk singgah sebentar atau tinggal lebih lama.',
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <item.icon className="mt-0.5 size-6 shrink-0 text-forest" strokeWidth={1.6} />
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">{item.title}</h2>
                    <p className="mt-1 text-[10px] leading-5 text-ink-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="popular" className="mx-3 rounded-[24px] bg-[#9eb49d] px-5 py-8 text-ink sm:mx-6 sm:px-8 lg:mx-8 lg:px-9">
            <div className="grid items-center gap-7 md:grid-cols-[0.65fr_2fr]">
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] text-forest uppercase">
                  Pilihan pelanggan
                </p>
                <h2 className="mt-2 font-display text-3xl leading-none font-bold">
                  Minuman
                  <br />
                  populer
                </h2>
                <p className="mt-3 max-w-[220px] text-[10px] leading-5 text-ink/60">
                  Racikan klasik dan signature yang paling sering dipesan.
                </p>
                <Link
                  to="/menu"
                  className="mt-5 inline-flex rounded-[10px] bg-cream px-4 py-2.5 text-[10px] font-bold text-ink transition hover:-translate-y-0.5"
                >
                  Lihat semua menu
                </Link>
              </div>

              <div className="grid grid-cols-3 divide-x divide-cream/30">
                {popularProducts.map((product) => (
                  <button
                    type="button"
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="group px-2 text-center sm:px-6"
                  >
                    <span className="mx-auto block aspect-square max-w-[170px] overflow-hidden rounded-full border-[5px] border-cream/35 shadow-[0_10px_20px_rgba(47,69,48,0.12)]">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </span>
                    <span className="mt-3 block font-display text-xs font-bold sm:text-base">
                      {product.shortName}
                    </span>
                    <span className="mt-1 block text-[8px] text-ink/55 sm:text-[9px]">
                      {product.category}
                    </span>
                    <span className="mt-1 block text-[10px] font-bold text-forest sm:text-xs">
                      {formatCurrency(product.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="px-5 py-11 sm:px-10 lg:px-12">
            <div className="mb-7 flex items-center gap-4">
              <span className="h-px flex-1 bg-forest/20" />
              <h2 className="font-display text-2xl font-bold text-ink">
                <span className="mr-2 text-sm text-forest">♥</span>
                Kami rekomendasikan
                <span className="ml-2 text-sm text-forest">♥</span>
              </h2>
              <span className="h-px flex-1 bg-forest/20" />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {recommendedProducts.map((product) => (
                <button
                  type="button"
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="group relative grid min-h-[130px] grid-cols-[82px_1fr] items-center gap-3 rounded-[16px] border border-forest/15 bg-[#faf5e9] p-2.5 pr-10 text-left transition hover:-translate-y-1 hover:border-forest/35 hover:shadow-md lg:grid-cols-[96px_1fr] lg:p-3 lg:pr-11"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="aspect-square w-full rounded-[12px] object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block font-display text-[13px] leading-4 font-bold text-ink lg:text-sm">
                      {product.name}
                    </span>
                    <span className="mt-1 block h-8 overflow-hidden text-[8px] leading-4 text-ink-muted">
                      {product.description}
                    </span>
                    <span className="mt-2 block text-[10px] font-bold text-forest lg:text-xs">
                      {formatCurrency(product.price)}
                    </span>
                  </span>
                  <span className="absolute right-2.5 bottom-2.5 grid size-8 place-items-center rounded-full bg-forest text-cream transition group-hover:bg-lime">
                    +
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section
            id="cerita"
            className="mx-3 mb-3 overflow-hidden rounded-[24px] bg-[#d8e3d3] sm:mx-6 sm:mb-6 lg:mx-8"
          >
            <div className="grid items-stretch md:grid-cols-[1.1fr_0.9fr]">
              <div className="px-6 py-10 sm:px-10 lg:px-12 lg:py-14">
                <p className="text-[9px] font-bold tracking-[0.15em] text-forest uppercase">
                  Yang kami banggakan
                </p>
                <h2 className="mt-3 max-w-md font-display text-3xl leading-[1.02] font-bold sm:text-4xl">
                  Dari kebun yang baik,
                  <br />
                  untuk cangkir yang jujur.
                </h2>
                <p className="mt-4 max-w-lg text-xs leading-6 text-ink-muted">
                  Kami memilih biji dari petani lokal, menyangrai dalam jumlah kecil,
                  dan menjaga setiap proses tetap transparan. Karena rasa yang baik
                  selalu punya asal yang jelas.
                </p>
                <div className="mt-7 grid grid-cols-3 gap-4">
                  {[
                    ['12+', 'Mitra petani'],
                    ['7 hari', 'Maks. usia roast'],
                    ['100%', 'Biji lokal'],
                  ].map(([value, label]) => (
                    <div key={label} className="border-l border-forest/20 pl-3">
                      <p className="font-display text-xl font-bold text-forest">{value}</p>
                      <p className="mt-1 text-[8px] leading-3 text-ink-muted">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="min-h-[280px]">
                <img
                  src="/images/hero-coffee.jpg"
                  alt="Kopi dingin Kopi Laju"
                  className="size-full object-cover"
                />
              </div>
            </div>
          </section>

          <section id="cara-pesan" className="px-6 py-11 sm:px-10 lg:px-12">
            <div className="grid gap-8 md:grid-cols-[0.7fr_2fr]">
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] text-forest uppercase">
                  Pesan tanpa antre
                </p>
                <h2 className="mt-2 font-display text-3xl leading-none font-bold">
                  Tiga langkah,
                  <br />
                  langsung melaju.
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  {
                    icon: QrCode,
                    number: '01',
                    title: 'Scan QR',
                    text: 'Scan kode di meja atau buka menu untuk takeaway.',
                  },
                  {
                    icon: ShoppingBag,
                    number: '02',
                    title: 'Pilih menu',
                    text: 'Atur ukuran, suhu, dan catatan sesuai selera.',
                  },
                  {
                    icon: Clock3,
                    number: '03',
                    title: 'Tunggu sebentar',
                    text: 'Bayar tunai atau QRIS. Kami racik pesananmu.',
                  },
                ].map((step) => (
                  <div key={step.number} className="border-t border-forest/20 pt-4">
                    <div className="flex items-center justify-between">
                      <step.icon className="size-6 text-forest" strokeWidth={1.6} />
                      <span className="font-display text-sm text-forest/60">{step.number}</span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold">{step.title}</h3>
                    <p className="mt-1 text-[10px] leading-5 text-ink-muted">{step.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section
            id="lokasi-home"
            className="mx-3 mb-3 overflow-hidden rounded-[22px] border border-forest/12 bg-[#faf5e9] sm:mx-6 sm:mb-6 lg:mx-8"
          >
            <div className="grid md:grid-cols-[0.9fr_1fr_0.8fr]">
              <div className="border-b border-forest/10 px-6 py-8 md:border-r md:border-b-0">
                <h2 className="font-display text-xl font-bold">Kami tunggu di sini</h2>
                <div className="mt-4 flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-forest" />
                  <div className="text-[9px] leading-5 text-ink-muted">
                    <p>Jl. Rasa Cepat No. 17, Bandung</p>
                    <p>Setiap hari · 07.00—22.00</p>
                    <p>+62 812 3456 7890</p>
                  </div>
                </div>
              </div>
              <div className="border-b border-forest/10 px-6 py-8 md:border-r md:border-b-0">
                <h2 className="font-display text-xl font-bold">
                  Kabar baru & menu musiman
                </h2>
                <p className="mt-2 text-[9px] text-ink-muted">
                  Dapatkan cerita biji dan promo secukupnya.
                </p>
                <div className="mt-4 flex overflow-hidden rounded-[10px] border border-forest/15 bg-white">
                  <input
                    type="email"
                    placeholder="Email kamu"
                    className="min-w-0 flex-1 bg-transparent px-3 text-[9px] outline-none"
                  />
                  <button type="button" className="bg-lime px-4 text-[9px] font-bold text-white">
                    Daftar
                  </button>
                </div>
              </div>
              <div className="relative min-h-40 overflow-hidden px-6 py-8">
                <CafeLineArt />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-2 border-t border-forest/10 px-6 py-5 text-[8px] text-ink-muted sm:flex-row sm:items-center sm:justify-between lg:px-12">
            <div className="flex items-center gap-3">
              <Logo />
              <span>© Kopi Laju, 2026</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-forest">
                <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
                GitHub × Vercel aktif
              </span>
              <span>Kebijakan privasi</span>
              <span>Syarat penggunaan</span>
            </div>
          </div>
        </div>
      </div>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </>
  )
}

function CafeLineArt() {
  return (
    <svg
      viewBox="0 0 260 150"
      className="absolute right-3 bottom-0 h-[145px] w-[250px] text-forest/55"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M30 145V65m0 27c-18-11-19-26-17-37 14 5 23 17 17 37Zm0-16c16-13 28-10 34-5-7 13-19 19-34 15" />
      <path d="M57 145V96m0 17c-13-8-14-19-12-27 10 4 17 12 12 27Zm0-8c12-10 21-8 26-4-5 10-14 14-26 11" />
      <path d="M183 145V71m0 24c-17-11-18-25-16-35 13 5 22 16 16 35Zm0-15c15-12 27-10 33-5-7 12-18 17-33 14" />
      <path d="M215 145V100m0 13c-12-8-13-18-11-26 9 4 15 12 11 26Zm0-8c11-9 20-7 25-3-5 9-13 13-25 10" />
      <path d="M81 111h91M91 111v34m71-34v34M108 110c0-21 7-35 18-35s18 14 18 35" />
      <path d="M126 74V46m-18 0h36M113 45c0-14 6-25 13-25s13 11 13 25M102 47h48" />
      <path d="M0 145h260" />
    </svg>
  )
}
