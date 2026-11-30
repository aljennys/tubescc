import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowRight,
  Bell,
  Check,
  Coffee,
  Heart,
  MapPin,
  PencilLine,
  ReceiptText,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ProductModal } from '../components/ProductModal'
import { useStore } from '../context/StoreContext'
import { api, errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { CustomerProfile, PlacedOrder, Product } from '../types'

type ProfileView = 'overview' | 'orders' | 'account'

const profileNavigation = [
  { id: 'overview', label: 'Ringkasan', icon: Coffee },
  { id: 'orders', label: 'Riwayat pesanan', icon: ReceiptText },
  { id: 'account', label: 'Data & preferensi', icon: Settings2 },
] as const

export function ProfilePage() {
  const { products } = useStore()
  const [view, setView] = useState<ProfileView>('overview')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [profile, setProfile] = useState<CustomerProfile | null>(null)
  const [orderHistory, setOrderHistory] = useState<PlacedOrder[]>([])
  const [name, setName] = useState('Pelanggan Kopi Laju')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [orderNotifications, setOrderNotifications] = useState(true)
  const [promoNotifications, setPromoNotifications] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void Promise.all([api.profile.get(), api.profile.orders()])
      .then(([nextProfile, nextOrders]) => {
        if (!active) return
        setProfile(nextProfile)
        setOrderHistory(nextOrders)
        setName(nextProfile.name)
        setPhone(nextProfile.phone)
        setEmail(nextProfile.email)
        setOrderNotifications(nextProfile.notifications.orders)
        setPromoNotifications(nextProfile.notifications.promos)
        setPageError(null)
      })
      .catch((error) => {
        if (active) setPageError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [])

  const displayName = name
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  const orders = useMemo<OrderRecord[]>(
    () =>
      orderHistory.map((order) => ({
        code: order.code,
        date: order.createdAt
          ? new Intl.DateTimeFormat('id-ID', {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(order.createdAt))
          : 'Waktu tidak tersedia',
        items: order.items
          .map((item) => `${item.quantity}× ${item.product.shortName}`)
          .join(', '),
        type: order.table ?? 'Takeaway',
        payment: order.payment === 'qris' ? 'QRIS' : 'Tunai',
        status:
          order.paymentStatus !== 'paid'
            ? 'Menunggu bayar'
            : order.status === 'completed'
              ? 'Selesai'
              : order.status === 'ready'
                ? 'Siap diambil'
                : order.status === 'processing'
                  ? 'Sedang diracik'
                  : 'Antrean barista',
        total: order.total,
        current: !['completed', 'cancelled'].includes(order.status ?? 'new'),
      })),
    [orderHistory],
  )

  const handleSave = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setPageError(null)
    try {
      const nextProfile = await api.profile.update({
        name,
        phone,
        email,
        orderNotifications,
        promoNotifications,
      })
      setProfile(nextProfile)
      setName(nextProfile.name)
      setPhone(nextProfile.phone)
      setEmail(nextProfile.email)
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2200)
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const favoriteProduct =
    profile?.favoriteProduct ??
    products.find((product) => product.id === 'laju-signature') ??
    null
  const memberSince = profile?.memberSince
    ? new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' })
        .format(new Date(profile.memberSince))
        .toUpperCase()
    : '—'

  return (
    <div className="min-h-[calc(100svh-76px)] bg-cream pb-16">
      <section className="relative overflow-hidden border-y border-forest/10 bg-[#dbe5d7]">
        <div className="absolute -top-24 right-[7%] size-64 rounded-full border-[38px] border-white/20" />
        <div className="page-shell relative py-9 sm:py-12">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="flex items-center gap-2 text-[9px] font-bold tracking-[0.16em] text-forest uppercase">
                <span className="h-px w-5 bg-forest/50" />
                Coffee passport
              </p>
              <h1 className="mt-3 font-display text-4xl leading-none font-bold tracking-[-0.05em] text-ink sm:text-5xl">
                Halo, {displayName.split(' ')[0]}.
                <br />
                Kopimu tercatat di sini.
              </h1>
              <p className="mt-4 max-w-lg text-xs leading-6 text-ink-muted">
                Pantau stempel kunjungan, pesan ulang racikan favorit, dan kelola
                detail akunmu.
              </p>
            </div>
            <div className="flex items-center gap-3 border-l border-forest/20 pl-4">
              <ShieldCheck className="size-5 text-forest" />
              <div>
                <p className="text-[8px] font-bold tracking-wider text-ink-muted uppercase">
                  Member sejak
                </p>
                <p className="mt-0.5 font-mono text-[10px] font-bold text-forest">
                   {memberSince}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell py-7 sm:py-10">
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar md:hidden">
          {profileNavigation.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex shrink-0 items-center gap-2 rounded-[10px] border px-3.5 py-2.5 text-[9px] font-bold transition ${
                view === item.id
                  ? 'border-forest bg-forest text-cream'
                  : 'border-forest/12 bg-white text-ink-muted'
              }`}
            >
              <item.icon className="size-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid gap-7 md:grid-cols-[230px_minmax(0,1fr)] lg:grid-cols-[270px_minmax(0,1fr)]">
          <aside className="hidden self-start md:sticky md:top-[100px] md:block">
            <div className="relative overflow-hidden rounded-[20px] bg-forest p-5 text-cream shadow-[0_18px_40px_rgba(65,106,82,0.16)]">
              <div className="absolute top-0 right-0 h-full w-7 bg-lime" />
              <div className="absolute -right-12 -bottom-14 size-36 rounded-full border-[22px] border-white/6" />
              <div className="relative pr-6">
                <div className="flex items-start justify-between">
                  <span className="grid size-12 place-items-center rounded-full border border-cream/25 bg-cream/10 font-display text-lg font-bold text-[#f4c3a4]">
                    {initials || 'KL'}
                  </span>
                  <span className="font-mono text-[7px] tracking-[0.16em] text-cream/45">
                    MEMBER / 047
                  </span>
                </div>
                <p className="mt-7 text-[8px] font-bold tracking-[0.15em] text-[#f3b189] uppercase">
                  Kopi Laju Regular
                </p>
                <h2 className="mt-1 truncate font-display text-xl font-bold">
                  {displayName}
                </h2>
                 <p className="mt-1 text-[8px] text-cream/50">
                   {profile?.points ?? 0} poin tersedia
                 </p>

                <div className="mt-6 flex items-end justify-between border-t border-cream/15 pt-4">
                  <div>
                    <p className="font-mono text-[7px] text-cream/35 uppercase">
                      Kunjungan
                    </p>
                     <p className="mt-1 font-display text-xl font-bold">
                       {profile?.visits ?? 0}
                     </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[7px] text-cream/35 uppercase">
                      Favorit
                    </p>
                     <p className="mt-1 max-w-24 truncate text-[9px] font-bold">
                       {favoriteProduct?.shortName ?? '—'}
                     </p>
                  </div>
                </div>
              </div>
            </div>

            <nav className="mt-5 border-t border-forest/15 pt-4" aria-label="Menu profil">
              {profileNavigation.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`flex w-full items-center gap-3 border-l-2 px-3 py-3 text-left transition ${
                    view === item.id
                      ? 'border-forest bg-[#e6ecdf] text-forest'
                      : 'border-transparent text-ink-muted hover:border-forest/25 hover:bg-white/55 hover:text-ink'
                  }`}
                >
                  <item.icon className="size-4" strokeWidth={1.8} />
                  <span className="flex-1 text-[9px] font-bold">{item.label}</span>
                  {view === item.id && <span className="size-1.5 rounded-full bg-forest" />}
                </button>
              ))}
            </nav>

            <div className="mt-5 border-l-2 border-lime px-3">
              <p className="text-[8px] leading-4 text-ink-muted">
                Butuh bantuan dengan pesanan?
              </p>
              <button type="button" className="mt-1 text-[8px] font-bold text-forest">
                Hubungi barista →
              </button>
            </div>
          </aside>

          <div className="min-w-0">
            {pageError && (
              <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-[9px] font-semibold text-red-700">
                {pageError}
              </p>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
              >
                {view === 'overview' && (
                  <OverviewView
                    orders={orders}
                    profile={profile}
                    favoriteProduct={favoriteProduct}
                    onOrderFavorite={() => setSelectedProduct(favoriteProduct)}
                    onViewOrders={() => setView('orders')}
                  />
                )}
                {view === 'orders' && <OrdersView orders={orders} />}
                {view === 'account' && (
                  <AccountView
                    name={name}
                    phone={phone}
                    email={email}
                    setName={setName}
                    setPhone={setPhone}
                    setEmail={setEmail}
                    orderNotifications={orderNotifications}
                    setOrderNotifications={setOrderNotifications}
                    promoNotifications={promoNotifications}
                    setPromoNotifications={setPromoNotifications}
                    saved={saved}
                    saving={saving}
                    error={pageError}
                    onSubmit={handleSave}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  )
}

function OverviewView({
  orders,
  profile,
  favoriteProduct,
  onOrderFavorite,
  onViewOrders,
}: {
  orders: OrderRecord[]
  profile: CustomerProfile | null
  favoriteProduct: Product | null
  onOrderFavorite: () => void
  onViewOrders: () => void
}) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="overflow-hidden rounded-[20px] border border-forest/13 bg-[#fbf7ed]">
          <div className="flex items-start justify-between border-b border-forest/12 bg-[#dbe5d7] px-5 py-4 sm:px-6">
            <div>
              <p className="text-[8px] font-bold tracking-[0.15em] text-forest uppercase">
                Stempel racikan
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">
                 {profile?.loyalty.remaining ?? 8} cangkir lagi, satu gratis.
              </h2>
            </div>
            <Sparkles className="size-5 text-lime" />
          </div>

          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
               {Array.from({ length: profile?.loyalty.goal ?? 8 }, (_, index) => (
                <div key={index} className="text-center">
                  <span
                    className={`mx-auto grid aspect-square w-full max-w-14 place-items-center rounded-full border-2 border-dashed ${
                       index < (profile?.loyalty.stamps ?? 0)
                        ? 'border-forest bg-forest text-[#f3b189]'
                        : 'border-forest/18 bg-white text-forest/25'
                    }`}
                  >
                     {index < (profile?.loyalty.stamps ?? 0) ? (
                      <Coffee className="size-4" />
                    ) : (
                      <span className="font-mono text-[8px]">{index + 1}</span>
                    )}
                  </span>
                  <span className="mt-1.5 block font-mono text-[6px] text-ink-muted">
                     {index < (profile?.loyalty.stamps ?? 0) ? 'STAMP' : 'OPEN'}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-forest/20 pt-4">
              <p className="text-[8px] leading-4 text-ink-muted">
                Berlaku untuk semua minuman ukuran regular.
              </p>
               <span className="font-mono text-[8px] font-bold text-forest">
                 {String(profile?.loyalty.stamps ?? 0).padStart(2, '0')} /{' '}
                 {String(profile?.loyalty.goal ?? 8).padStart(2, '0')}
               </span>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden rounded-[20px] bg-[#263c30] p-5 text-cream sm:p-6">
          <Heart className="absolute -right-5 -bottom-5 size-28 text-white/5" />
          <p className="text-[8px] font-bold tracking-[0.15em] text-[#f3b189] uppercase">
            Pesanan favorit
          </p>
          <div className="relative mt-5 flex items-center gap-4">
             {favoriteProduct && (
               <img
                 src={favoriteProduct.image}
                 alt={favoriteProduct.name}
                 className="size-20 rounded-full border-4 border-cream/15 object-cover"
               />
             )}
             <div className="min-w-0">
               <h2 className="font-display text-xl font-bold">
                 {favoriteProduct?.shortName ?? 'Belum ada favorit'}
               </h2>
              <p className="mt-1 text-[8px] leading-4 text-cream/45">
                Regular · dingin
                <br />
                normal sugar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOrderFavorite}
            disabled={!favoriteProduct}
            className="relative mt-6 flex w-full items-center justify-between border-t border-cream/15 pt-4 text-[9px] font-bold text-[#f3b189]"
          >
            Pesan racikan ini
            <ArrowRight className="size-3.5" />
          </button>
        </section>
      </div>

      <section className="overflow-hidden rounded-[20px] border border-forest/13 bg-white">
        <div className="flex items-center justify-between border-b border-forest/10 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[8px] font-bold tracking-[0.14em] text-forest uppercase">
              Pesanan terakhir
            </p>
            <h2 className="mt-1 font-display text-xl font-bold">Jejak kopi terbaru</h2>
          </div>
          <button
            type="button"
            onClick={onViewOrders}
            className="text-[8px] font-bold text-forest"
          >
            Lihat semua
          </button>
        </div>
         {orders[0] ? (
           <OrderRow order={orders[0]} />
         ) : (
           <p className="px-6 py-8 text-center text-[9px] text-ink-muted">
             Belum ada riwayat pesanan.
           </p>
         )}
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
           { value: String(profile?.visits ?? 0), label: 'Kunjungan', icon: MapPin },
           {
             value: String(profile?.points ?? 0),
             label: 'Poin tersedia',
             icon: Sparkles,
           },
           {
             value: String(profile?.monthlyCups ?? 0),
             label: 'Cangkir bulan ini',
             icon: Coffee,
           },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-4 border-t border-forest/18 px-1 pt-4"
          >
            <span className="grid size-9 place-items-center rounded-full bg-sage text-forest">
              <stat.icon className="size-4" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-ink">{stat.value}</p>
              <p className="text-[8px] text-ink-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function OrdersView({ orders }: { orders: OrderRecord[] }) {
  return (
    <section className="overflow-hidden rounded-[20px] border border-forest/13 bg-white">
      <div className="border-b border-forest/10 bg-[#dbe5d7] px-5 py-5 sm:px-7">
        <p className="text-[8px] font-bold tracking-[0.15em] text-forest uppercase">
          Riwayat pesanan
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold">Semua yang pernah melaju</h2>
        <p className="mt-2 text-[9px] text-ink-muted">
          {orders.length} pesanan tersimpan dalam coffee passport ini.
        </p>
      </div>
      <div className="divide-y divide-forest/10">
        {orders.map((order, index) => (
          <OrderRow key={`${order.code}-${index}`} order={order} />
        ))}
      </div>
    </section>
  )
}

function OrderRow({
  order,
}: {
  order: OrderRecord
}) {
  const content = (
    <div
      className={`grid gap-4 px-5 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6 ${
        order.current ? 'bg-[#fbf5e8]' : 'bg-white'
      }`}
    >
      <div className="flex gap-4">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-full ${
            order.current ? 'bg-lime text-white' : 'bg-sage text-forest'
          }`}
        >
          <ReceiptText className="size-4" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[9px] font-bold text-ink">{order.code}</p>
            <span
              className={`px-2 py-1 text-[6px] font-bold tracking-wider uppercase ${
                order.current
                  ? 'bg-[#f4ddcd] text-[#a85731]'
                  : 'bg-[#e6f1e9] text-forest'
              }`}
            >
              {order.status}
            </span>
          </div>
          <p className="mt-2 truncate text-[10px] font-bold text-ink">{order.items}</p>
          <p className="mt-1 text-[8px] text-ink-muted">
            {order.date} · {order.type} · {order.payment}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 pl-14 sm:justify-end sm:pl-0">
        <p className="text-[11px] font-bold text-forest">{formatCurrency(order.total)}</p>
        {order.current ? (
          <Link
            to={`/order/${order.code}`}
            className="grid size-8 place-items-center rounded-full bg-forest text-cream"
            aria-label={`Lihat pesanan ${order.code}`}
          >
            <ArrowRight className="size-3.5" />
          </Link>
        ) : (
          <span className="grid size-8 place-items-center rounded-full border border-forest/12 text-forest/45">
            <Check className="size-3.5" />
          </span>
        )}
      </div>
    </div>
  )

  return content
}

function AccountView({
  name,
  phone,
  email,
  setName,
  setPhone,
  setEmail,
  orderNotifications,
  setOrderNotifications,
  promoNotifications,
  setPromoNotifications,
  saved,
  saving,
  error,
  onSubmit,
}: {
  name: string
  phone: string
  email: string
  setName: (value: string) => void
  setPhone: (value: string) => void
  setEmail: (value: string) => void
  orderNotifications: boolean
  setOrderNotifications: (value: boolean) => void
  promoNotifications: boolean
  setPromoNotifications: (value: boolean) => void
  saved: boolean
  saving: boolean
  error: string | null
  onSubmit: (event: FormEvent) => void
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="overflow-hidden rounded-[20px] border border-forest/13 bg-[#fbf7ed]"
    >
      <div className="flex items-start justify-between border-b border-forest/12 bg-[#dbe5d7] px-5 py-5 sm:px-7">
        <div>
          <p className="text-[8px] font-bold tracking-[0.15em] text-forest uppercase">
            Data & preferensi
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold">Kenali pelanggan kami</h2>
        </div>
        <PencilLine className="size-5 text-forest" />
      </div>

      <div className="grid border-b border-forest/12 sm:grid-cols-[120px_minmax(0,1fr)]">
        <div className="border-b border-forest/10 px-5 py-5 sm:border-r sm:border-b-0 sm:py-7">
          <p className="font-mono text-[8px] font-bold text-lime">01 / IDENTITAS</p>
        </div>
        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-7 sm:py-7">
          <label className="sm:col-span-2">
            <span className="field-label">Nama lengkap</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="input-field"
            />
          </label>
          <label>
            <span className="field-label">Nomor WhatsApp</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="input-field"
              inputMode="tel"
            />
          </label>
          <label>
            <span className="field-label">Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input-field"
              type="email"
            />
          </label>
        </div>
      </div>

      <div className="grid sm:grid-cols-[120px_minmax(0,1fr)]">
        <div className="border-b border-forest/10 px-5 py-5 sm:border-r sm:border-b-0 sm:py-7">
          <p className="font-mono text-[8px] font-bold text-lime">02 / KABAR</p>
        </div>
        <div className="divide-y divide-forest/10 px-5 sm:px-7">
          <PreferenceToggle
            icon={Bell}
            title="Status pesanan"
            description="Pengingat saat kopi mulai diracik dan siap diambil."
            active={orderNotifications}
            onChange={setOrderNotifications}
          />
          <PreferenceToggle
            icon={Sparkles}
            title="Menu & promo musiman"
            description="Kabar singkat tentang racikan baru dan hadiah member."
            active={promoNotifications}
            onChange={setPromoNotifications}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-forest/12 bg-white/55 px-5 py-4 sm:px-7">
        <p className="flex items-center gap-2 text-[8px] text-ink-muted">
          <ShieldCheck className="size-3.5 text-forest" />
          Data hanya digunakan untuk pengalaman pemesanan.
        </p>
         <button
           type="submit"
           disabled={saving}
          className={`inline-flex min-h-10 items-center gap-2 rounded-[9px] px-4 text-[9px] font-bold text-white transition ${
            saved ? 'bg-forest' : 'bg-lime hover:bg-[#c96738]'
          }`}
        >
           {saved ? <Check className="size-3.5" /> : <UserRound className="size-3.5" />}
           {saving
             ? 'Menyimpan...'
             : saved
               ? 'Perubahan tersimpan'
               : 'Simpan perubahan'}
         </button>
         {error && <span className="text-[8px] font-semibold text-red-600">{error}</span>}
      </div>
    </form>
  )
}

function PreferenceToggle({
  icon: Icon,
  title,
  description,
  active,
  onChange,
}: {
  icon: typeof Bell
  title: string
  description: string
  active: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <div className="flex items-center gap-4 py-5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sage text-forest">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold text-ink">{title}</p>
        <p className="mt-0.5 text-[8px] leading-4 text-ink-muted">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!active)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          active ? 'bg-forest' : 'bg-ink/12'
        }`}
        role="switch"
        aria-checked={active}
        aria-label={title}
      >
        <span
          className={`absolute top-1 size-4 rounded-full bg-white shadow-sm transition ${
            active ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}

interface OrderRecord {
  code: string
  date: string
  items: string
  type: string
  payment: string
  status: string
  total: number
  current: boolean
}
