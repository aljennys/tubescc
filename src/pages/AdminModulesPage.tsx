import {
  CircleUserRound,
  Coffee,
  Download,
  MoreHorizontal,
  Plus,
  QrCode,
  Search,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { api, errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type {
  CafeTable,
  PlacedOrder,
  Product,
  StaffMember,
  StoreSettings,
} from '../types'

export function OrdersAdminPage() {
  const [orders, setOrders] = useState<PlacedOrder[]>([])
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api.orders
      .list()
      .then((result) => {
        if (active) setOrders(result)
      })
      .catch((error) => {
        if (active) setPageError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <AdminPage
      breadcrumb="Pesanan"
      eyebrow="Operasional"
      title="Semua pesanan"
      description="Pantau pesanan dine-in, takeaway, pembayaran, dan progres peracikan."
      action="Buka POS"
      actionHref="/pos"
      icon={ShoppingBag}
    >
      <AdminError message={pageError} />
      <div className="admin-table-wrap">
        <table className="admin-table min-w-[760px]">
          <thead>
            <tr>
              <th>Pesanan</th><th>Pelanggan</th><th>Tipe</th><th>Item</th><th>Pembayaran</th><th>Status</th><th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
             {orders.map((order) => (
               <tr key={order.code}>
                 <td className="font-semibold">#{order.code}</td>
                 <td>{order.customerName}</td>
                 <td>{order.table ?? (order.orderType === 'dine-in' ? 'Dine in' : 'Takeaway')}</td>
                 <td>{order.items.length} item</td>
                 <td>{order.payment === 'qris' ? 'QRIS' : 'Tunai'}</td>
                 <td>
                   <StatusBadge
                     label={
                       order.paymentStatus !== 'paid'
                         ? 'Menunggu bayar'
                         : order.status === 'new'
                           ? 'Baru'
                           : order.status === 'processing'
                             ? 'Diproses'
                             : order.status === 'ready'
                               ? 'Siap'
                               : 'Selesai'
                     }
                   />
                 </td>
                 <td className="text-right font-semibold">{formatCurrency(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminPage>
  )
}

export function ProductsAdminPage() {
  const { refreshProducts } = useStore()
  const [products, setProducts] = useState<Product[]>([])
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Product | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  const loadProducts = async () => {
    try {
      setProducts(await api.products.list(true))
      setPageError(null)
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadProducts)
  }, [])

  const filtered = useMemo(
    () => products.filter((product) => product.name.toLowerCase().includes(query.toLowerCase())),
    [products, query],
  )

  const saveProduct = async (input: Partial<Product>) => {
    setSaving(true)
    setPageError(null)
    try {
      if (editing) {
        await api.products.update(editing.id, input)
      } else {
        await api.products.create(input)
      }
      await loadProducts()
      await refreshProducts()
      setDialogOpen(false)
      setEditing(null)
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminPage
      breadcrumb="Menu"
      eyebrow="Katalog"
      title="Menu & produk"
      description="Kelola kategori, harga, varian, ketersediaan, dan tampilan menu customer."
      action="Tambah produk"
      onAction={() => {
        setEditing(null)
        setDialogOpen(true)
      }}
      icon={Coffee}
    >
      <AdminError message={pageError} />
      <Toolbar query={query} setQuery={setQuery} placeholder="Cari produk..." />
      <div className="admin-table-wrap mt-4">
        <table className="admin-table min-w-[720px]">
          <thead>
            <tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th className="text-right">Aksi</th></tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <img src={product.image} alt="" className="size-9 rounded-[6px] object-cover" />
                    <span className="font-semibold">{product.name}</span>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>{formatCurrency(product.price)}</td>
                <td>{product.stock} unit</td>
                 <td>
                   <StatusBadge
                     label={!product.active ? 'Nonaktif' : product.stock > 0 ? 'Aktif' : 'Habis'}
                   />
                 </td>
                 <td className="text-right">
                   <button
                     type="button"
                     onClick={() => {
                       setEditing(product)
                       setDialogOpen(true)
                     }}
                     className="admin-row-button"
                   >
                     Edit
                   </button>
                 </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dialogOpen && (
        <ProductDialog
          product={editing}
          saving={saving}
          error={pageError}
          onClose={() => {
            setDialogOpen(false)
            setEditing(null)
          }}
          onSave={(input) => void saveProduct(input)}
        />
      )}
    </AdminPage>
  )
}

export function TablesAdminPage() {
  const [tables, setTables] = useState<CafeTable[]>([])
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api.tables
      .list()
      .then((result) => {
        if (active) setTables(result)
      })
      .catch((error) => {
        if (active) setPageError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [])

  const addTable = async () => {
    setSaving(true)
    setPageError(null)
    try {
      await api.tables.create()
      setTables(await api.tables.list())
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminPage
      breadcrumb="Meja & QR"
      eyebrow="Dine-in"
      title="Meja & kode QR"
      description="Atur meja, status penggunaan, dan unduh QR untuk pemesanan dine-in."
      action="Tambah meja"
      onAction={() => void addTable()}
      actionDisabled={saving}
      icon={QrCode}
    >
      <AdminError message={pageError} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tables.map((table) => (
          <div key={table.number} className="rounded-[10px] border border-[#e4e7e3] bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[8px] text-[#8b908b]">Meja</p>
                <p className="mt-1 text-2xl font-medium tracking-tight">{table.number}</p>
              </div>
               <span className="grid size-9 place-items-center rounded-[7px] bg-[#f2f5f1] text-[#14805d]">
                 <QRCodeSVG
                   id={`table-qr-${table.number}`}
                   value={table.qrCode}
                   size={24}
                   fgColor="#14805d"
                 />
              </span>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[#eceeeb] pt-3">
              <span className={`flex items-center gap-1.5 text-[8px] ${table.occupied ? 'text-[#a46331]' : 'text-[#14805d]'}`}>
                <span className={`size-1.5 rounded-full ${table.occupied ? 'bg-[#c47b43]' : 'bg-[#14805d]'}`} />
                {table.occupied ? 'Digunakan' : 'Tersedia'}
              </span>
               <button
                 type="button"
                 onClick={() => downloadTableQr(table)}
                 className="text-[8px] font-semibold text-[#14805d]"
               >
                 Unduh QR
               </button>
            </div>
          </div>
        ))}
      </div>
    </AdminPage>
  )
}

export function UsersAdminPage() {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  const loadStaff = async () => {
    try {
      setStaff(await api.staff.list())
      setPageError(null)
    } catch (error) {
      setPageError(errorMessage(error))
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadStaff)
  }, [])

  const saveStaff = async (input: { name: string; role: string; email: string }) => {
    setSaving(true)
    setPageError(null)
    try {
      await api.staff.create(input)
      await loadStaff()
      setDialogOpen(false)
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminPage
      breadcrumb="Pengguna"
      eyebrow="Akses"
      title="Tim & hak akses"
      description="Kelola akun admin dan kasir yang dapat mengakses sistem Kopi Laju."
      action="Tambah pengguna"
      onAction={() => setDialogOpen(true)}
      icon={Users}
    >
      <AdminError message={pageError} />
      <div className="admin-table-wrap">
        <table className="admin-table min-w-[650px]">
          <thead><tr><th>Pengguna</th><th>Role</th><th>Email</th><th>Status</th><th className="text-right">Aksi</th></tr></thead>
          <tbody>
             {staff.map((member) => (
               <tr key={member.id}>
                <td>
                  <span className="flex items-center gap-3 font-semibold">
                    <span className="grid size-8 place-items-center rounded-full bg-[#eef2ed]"><CircleUserRound className="size-4" /></span>
                     {member.name}
                  </span>
                </td>
                 <td>{member.role}</td><td>{member.email}</td>
                 <td><StatusBadge label={member.active ? 'Aktif' : 'Nonaktif'} /></td>
                <td className="text-right"><button type="button" className="admin-row-button"><MoreHorizontal className="size-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dialogOpen && (
        <StaffDialog
          saving={saving}
          error={pageError}
          onClose={() => setDialogOpen(false)}
          onSave={(input) => void saveStaff(input)}
        />
      )}
    </AdminPage>
  )
}

export function SettingsAdminPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api.settings
      .get()
      .then((result) => {
        if (active) setSettings(result)
      })
      .catch((error) => {
        if (active) setPageError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [])

  const saveSettings = async () => {
    if (!settings) return
    setSaving(true)
    setPageError(null)
    try {
      setSettings(await api.settings.update(settings))
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2200)
    } catch (error) {
      setPageError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const updateSetting = (key: keyof StoreSettings, value: string) => {
    setSettings((current) =>
      current
        ? {
            ...current,
            [key]: key === 'dailySalesTarget' ? Number(value) : value,
          }
        : current,
    )
  }

  return (
    <AdminPage
      breadcrumb="Pengaturan"
      eyebrow="Workspace"
      title="Pengaturan kedai"
      description="Informasi dasar, jam operasional, preferensi pesanan, dan pembayaran."
      action={saving ? 'Menyimpan...' : saved ? 'Tersimpan' : 'Simpan perubahan'}
      onAction={() => void saveSettings()}
      actionDisabled={!settings || saving}
      icon={Settings}
    >
      <AdminError message={pageError} />
      <div className="grid gap-4 xl:grid-cols-2">
        <SettingsCard title="Informasi kedai">
          <AdminField
            label="Nama kedai"
            value={settings?.storeName ?? ''}
            onChange={(value) => updateSetting('storeName', value)}
          />
          <AdminField
            label="Alamat"
            value={settings?.address ?? ''}
            onChange={(value) => updateSetting('address', value)}
          />
          <AdminField
            label="Nomor WhatsApp"
            value={settings?.whatsapp ?? ''}
            onChange={(value) => updateSetting('whatsapp', value)}
          />
        </SettingsCard>
        <SettingsCard title="Operasional & pesanan">
          <AdminField
            label="Jam buka"
            value={settings?.opensAt ?? ''}
            onChange={(value) => updateSetting('opensAt', value)}
          />
          <AdminField
            label="Jam tutup"
            value={settings?.closesAt ?? ''}
            onChange={(value) => updateSetting('closesAt', value)}
          />
          <AdminField
            label="Estimasi penyajian"
            value={settings?.preparationEstimate ?? ''}
            onChange={(value) => updateSetting('preparationEstimate', value)}
          />
          <AdminField
            label="Target penjualan harian"
            value={String(settings?.dailySalesTarget ?? '')}
            onChange={(value) => updateSetting('dailySalesTarget', value)}
            type="number"
          />
        </SettingsCard>
      </div>
    </AdminPage>
  )
}

function AdminPage({
  breadcrumb,
  eyebrow,
  title,
  description,
  action,
  actionHref,
  onAction,
  actionDisabled = false,
  icon: Icon,
  children,
}: {
  breadcrumb: string
  eyebrow: string
  title: string
  description: string
  action: string
  actionHref?: string
  onAction?: () => void
  actionDisabled?: boolean
  icon: typeof Coffee
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#fbfbfa]">
      <div className="flex h-15 items-center border-b border-[#e9ebe7] bg-white px-4 text-[9px] text-[#7d837d] sm:px-7">
        Workspace <span className="mx-2 text-[#b8bdb8]">›</span> <span className="font-semibold text-[#303430]">{breadcrumb}</span>
      </div>
      <div className="mx-auto max-w-[1320px] px-4 py-7 sm:px-7 lg:py-9">
        <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[8px] font-bold tracking-[0.16em] text-[#14805d] uppercase">
              <span className="h-px w-4 bg-[#14805d]" />{eyebrow}
            </p>
            <h1 className="mt-3 text-[30px] font-medium tracking-[-0.045em] text-[#202320]">{title}</h1>
            <p className="mt-2 text-[9px] text-[#858b85]">{description}</p>
          </div>
           {actionHref ? (
             <Link
               to={actionHref}
               className="inline-flex h-10 items-center gap-2 self-start rounded-[7px] bg-[#171a17] px-4 text-[9px] font-semibold text-white sm:self-auto"
             >
               <Plus className="size-3.5" />
               {action}
             </Link>
           ) : (
             <button
               type="button"
               onClick={onAction}
               disabled={actionDisabled}
               className="inline-flex h-10 items-center gap-2 self-start rounded-[7px] bg-[#171a17] px-4 text-[9px] font-semibold text-white disabled:cursor-wait disabled:opacity-60 sm:self-auto"
             >
               <Plus className="size-3.5" />
               {action}
             </button>
           )}
        </div>
        <div className="mb-5 flex items-center gap-2 border-y border-[#eceeeb] py-3 text-[8px] text-[#858b85]">
          <Icon className="size-3.5 text-[#14805d]" />
          Data diperbarui beberapa detik lalu
        </div>
        {children}
      </div>
    </div>
  )
}

function Toolbar({
  query,
  setQuery,
  placeholder,
}: {
  query: string
  setQuery: (value: string) => void
  placeholder: string
}) {
  return (
    <div className="flex items-center justify-between rounded-[10px] border border-[#e4e7e3] bg-white p-3">
      <label className="relative w-full max-w-xs">
        <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#929792]" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} className="h-9 w-full rounded-[6px] border border-[#e4e7e3] pl-9 text-[9px] outline-none focus:border-[#14805d]" />
      </label>
      <button type="button" className="ml-3 grid size-9 place-items-center rounded-[6px] border border-[#e4e7e3]" aria-label="Ekspor"><Download className="size-3.5" /></button>
    </div>
  )
}

function StatusBadge({ label }: { label: string }) {
  const active = ['Aktif', 'Siap', 'Selesai'].includes(label)
  return <span className={`rounded-sm px-2 py-1 text-[7px] font-semibold ${active ? 'bg-[#e7f4ed] text-[#14805d]' : 'bg-[#f7eddf] text-[#9a6629]'}`}>{label}</span>
}

function SettingsCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[10px] border border-[#e4e7e3] bg-white p-5">
      <h2 className="text-[11px] font-semibold">{title}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )
}

function AdminField({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'number'
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[8px] font-medium text-[#666c66]">{label}</span>
       <input
         value={value}
         onChange={(event) => onChange(event.target.value)}
         type={type}
         className="h-10 w-full rounded-[6px] border border-[#e2e5e1] px-3 text-[9px] outline-none focus:border-[#14805d]"
       />
     </label>
   )
 }

function AdminError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p className="mb-4 rounded-[8px] bg-red-50 px-4 py-3 text-[9px] font-semibold text-red-700">
      {message}
    </p>
  )
}

function ProductDialog({
  product,
  saving,
  error,
  onClose,
  onSave,
}: {
  product: Product | null
  saving: boolean
  error: string | null
  onClose: () => void
  onSave: (input: Partial<Product>) => void
}) {
  const [draft, setDraft] = useState({
    name: product?.name ?? '',
    shortName: product?.shortName ?? '',
    description: product?.description ?? '',
    price: String(product?.price ?? 24000),
    category: product?.category ?? 'Kopi Susu',
    image: product?.image ?? '/images/kopi-susu.jpg',
    stock: String(product?.stock ?? 10),
    minimumStock: String(product?.minimumStock ?? 10),
    sku: product?.sku ?? '',
    active: product?.active ?? true,
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave({
      name: draft.name,
      shortName: draft.shortName || draft.name,
      description: draft.description,
      price: Number(draft.price),
      category: draft.category as Product['category'],
      image: draft.image,
      stock: Number(draft.stock),
      minimumStock: Number(draft.minimumStock),
      sku: draft.sku || undefined,
      rating: product?.rating ?? 0,
      active: draft.active,
    })
  }

  return (
    <AdminDialog
      title={product ? 'Edit produk' : 'Tambah produk'}
      description="Data ini langsung digunakan oleh katalog customer dan inventori."
      onClose={onClose}
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <DialogField
          label="Nama produk"
          value={draft.name}
          onChange={(value) => setDraft((current) => ({ ...current, name: value }))}
          required
        />
        <DialogField
          label="Nama singkat"
          value={draft.shortName}
          onChange={(value) => setDraft((current) => ({ ...current, shortName: value }))}
        />
        <label>
          <span className="mb-1.5 block text-[8px] font-medium text-[#666c66]">
            Kategori
          </span>
          <select
            value={draft.category}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                category: event.target.value as Product['category'],
              }))
            }
            className="h-10 w-full rounded-[6px] border border-[#e2e5e1] px-3 text-[9px] outline-none focus:border-[#14805d]"
          >
            {['Kopi Susu', 'Espresso', 'Non Kopi', 'Pastry'].map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
        <DialogField
          label="Harga"
          value={draft.price}
          onChange={(value) => setDraft((current) => ({ ...current, price: value }))}
          type="number"
          required
        />
        <DialogField
          label="Stok"
          value={draft.stock}
          onChange={(value) => setDraft((current) => ({ ...current, stock: value }))}
          type="number"
          required
        />
        <DialogField
          label="Batas minimum"
          value={draft.minimumStock}
          onChange={(value) =>
            setDraft((current) => ({ ...current, minimumStock: value }))
          }
          type="number"
          required
        />
        <DialogField
          label="SKU"
          value={draft.sku}
          onChange={(value) => setDraft((current) => ({ ...current, sku: value }))}
          required={Boolean(product)}
        />
        <DialogField
          label="Path gambar"
          value={draft.image}
          onChange={(value) => setDraft((current) => ({ ...current, image: value }))}
          required
        />
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-[8px] font-medium text-[#666c66]">
            Deskripsi
          </span>
          <textarea
            value={draft.description}
            onChange={(event) =>
              setDraft((current) => ({ ...current, description: event.target.value }))
            }
            className="min-h-20 w-full rounded-[6px] border border-[#e2e5e1] p-3 text-[9px] outline-none focus:border-[#14805d]"
          />
        </label>
        <label className="flex items-center gap-2 text-[9px] font-semibold">
          <input
            type="checkbox"
            checked={draft.active}
            onChange={(event) =>
              setDraft((current) => ({ ...current, active: event.target.checked }))
            }
          />
          Tampilkan di katalog
        </label>
        <DialogActions saving={saving} error={error} onClose={onClose} />
      </form>
    </AdminDialog>
  )
}

function StaffDialog({
  saving,
  error,
  onClose,
  onSave,
}: {
  saving: boolean
  error: string | null
  onClose: () => void
  onSave: (input: { name: string; role: string; email: string }) => void
}) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('Kasir')
  const [email, setEmail] = useState('')

  return (
    <AdminDialog
      title="Tambah pengguna"
      description="Buat akun operasional baru untuk tim Kopi Laju."
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave({ name, role, email })
        }}
        className="grid gap-4"
      >
        <DialogField label="Nama lengkap" value={name} onChange={setName} required />
        <DialogField
          label="Email"
          value={email}
          onChange={setEmail}
          type="email"
          required
        />
        <label>
          <span className="mb-1.5 block text-[8px] font-medium text-[#666c66]">Role</span>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="h-10 w-full rounded-[6px] border border-[#e2e5e1] px-3 text-[9px] outline-none focus:border-[#14805d]"
          >
            {['Kasir', 'Admin', 'Pemilik'].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <DialogActions saving={saving} error={error} onClose={onClose} />
      </form>
    </AdminDialog>
  )
}

function AdminDialog({
  title,
  description,
  onClose,
  children,
}: {
  title: string
  description: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-[#171a17]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="my-6 w-full max-w-[620px] rounded-[14px] bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            <p className="mt-1 text-[9px] text-[#858b85]">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-[7px] bg-[#eef2ed]"
            aria-label="Tutup"
          >
            ×
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

function DialogField({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'number' | 'email'
  required?: boolean
}) {
  return (
    <label>
      <span className="mb-1.5 block text-[8px] font-medium text-[#666c66]">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        required={required}
        className="h-10 w-full rounded-[6px] border border-[#e2e5e1] px-3 text-[9px] outline-none focus:border-[#14805d]"
      />
    </label>
  )
}

function DialogActions({
  saving,
  error,
  onClose,
}: {
  saving: boolean
  error: string | null
  onClose: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 sm:col-span-2">
      {error && <span className="mr-auto text-[8px] font-semibold text-red-600">{error}</span>}
      <button
        type="button"
        onClick={onClose}
        className="h-10 rounded-[7px] border border-[#e2e5e1] px-4 text-[9px] font-semibold"
      >
        Batal
      </button>
      <button
        type="submit"
        disabled={saving}
        className="h-10 rounded-[7px] bg-[#171a17] px-4 text-[9px] font-semibold text-white disabled:cursor-wait disabled:opacity-60"
      >
        {saving ? 'Menyimpan...' : 'Simpan'}
      </button>
    </div>
  )
}

function downloadTableQr(table: CafeTable) {
  const svg = document.getElementById(`table-qr-${table.number}`)
  if (!svg) return
  const source = `<?xml version="1.0" encoding="UTF-8"?>${svg.outerHTML}`
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `kopi-laju-meja-${table.number}.svg`
  link.click()
  URL.revokeObjectURL(url)
}
