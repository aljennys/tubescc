import {
  BarChart3,
  Boxes,
  Coffee,
  ExternalLink,
  LayoutGrid,
  LogOut,
  QrCode,
  ReceiptText,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Logo } from './Logo'

const workspaceItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutGrid, end: true },
  { label: 'POS kasir', to: '/pos', icon: Coffee, end: false },
  { label: 'Pesanan', to: '/admin/orders', icon: ReceiptText, end: false },
  { label: 'Menu', to: '/admin/products', icon: ShoppingBag, end: false },
  { label: 'Stok produk', to: '/admin/inventory', icon: Boxes, end: false },
  { label: 'Meja & QR', to: '/admin/tables', icon: QrCode, end: false },
]

const managementItems = [
  { label: 'Laporan', to: '/admin/reports', icon: BarChart3, end: false },
  { label: 'Pengguna', to: '/admin/users', icon: Users, end: false },
  { label: 'Pengaturan', to: '/admin/settings', icon: Settings, end: false },
]

export function BackofficeLayout() {
  return (
    <div className="min-h-screen bg-[#fbfbfa] text-[#242824]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[188px] flex-col border-r border-[#e5e8e4] bg-white md:flex xl:w-[220px]">
        <div className="flex h-15 items-center border-b border-[#e9ebe8] px-5">
          <Logo />
        </div>

        <div className="mx-4 mt-4 rounded-[8px] border border-[#e4e7e3] bg-[#faf9f6] p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-[6px] border border-[#e2e5e1] bg-white text-[#14805d]">
              <Coffee className="size-4" strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[9px] font-semibold text-[#333733]">Kopi Laju</p>
              <p className="mt-0.5 text-[7px] text-[#898e89]">Satu cabang · Bandung</p>
            </div>
          </div>
        </div>

        <nav className="mt-5 px-3" aria-label="Backoffice">
          <p className="mb-2 px-2 text-[7px] font-semibold tracking-[0.14em] text-[#9ba09b] uppercase">
            Operasional
          </p>
          <div className="space-y-0.5">
            {workspaceItems.map((item) => (
              <SidebarLink key={item.label} {...item} />
            ))}
          </div>

          <p className="mt-6 mb-2 px-2 text-[7px] font-semibold tracking-[0.14em] text-[#9ba09b] uppercase">
            Manajemen
          </p>
          <div className="space-y-0.5">
            {managementItems.map((item) => (
              <SidebarLink key={item.label} {...item} />
            ))}
          </div>
        </nav>

        <div className="mt-auto">
          <div className="mx-4 border-l-2 border-[#39b98a] px-3 py-1">
            <p className="text-[8px] leading-4 text-[#5f655f]">
              Penjualan jelas.
              <br />
              Operasional lebih terarah.
            </p>
          </div>
          <div className="mt-4 border-t border-[#e9ebe8] p-4">
            <a
              href="/"
              className="mb-3 flex items-center gap-2 rounded-[7px] px-2 py-2 text-[8px] font-medium text-[#6c726c] transition hover:bg-[#f2f5f2] hover:text-[#14805d]"
            >
              <ExternalLink className="size-3.5" />
              Lihat website customer
            </a>
            <div className="flex items-center gap-3 px-2">
              <span className="grid size-8 place-items-center rounded-full bg-[#f1f3ef] text-[8px] font-semibold text-[#374037]">
                AP
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[8px] font-semibold text-[#373b37]">Ari Pratama</p>
                <p className="text-[7px] text-[#969b96]">Pemilik kedai</p>
              </div>
              <LogOut className="size-3.5 text-[#9ba09b]" />
            </div>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e5e8e4] bg-white/95 px-4 backdrop-blur-xl md:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <a href="/" className="grid size-9 place-items-center rounded-[8px] border border-[#e4e7e3] bg-white" aria-label="Website customer">
            <ExternalLink className="size-3.5" />
          </a>
          <span className="grid size-9 place-items-center rounded-full bg-[#e7f4ed] text-[9px] font-semibold text-[#14805d]">
            AP
          </span>
        </div>
      </header>

      <main className="min-h-screen pb-20 md:ml-[188px] md:pb-0 xl:ml-[220px]">
        <Outlet />
      </main>

      <nav className="fixed right-3 bottom-3 left-3 z-50 flex items-center justify-around rounded-[14px] border border-[#dfe3df] bg-white/95 p-1.5 shadow-[0_10px_30px_rgba(24,35,27,0.12)] backdrop-blur-xl md:hidden">
        {workspaceItems.slice(0, 4).map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex min-w-[68px] flex-col items-center gap-1 rounded-[9px] px-2 py-2 text-[7px] font-semibold transition ${
                isActive ? 'bg-[#e7f4ed] text-[#14805d]' : 'text-[#858b85]'
              }`
            }
          >
            <item.icon className="size-[16px]" strokeWidth={1.7} />
            {item.label === 'POS kasir' ? 'POS' : item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function SidebarLink({
  label,
  to,
  icon: Icon,
  end,
}: {
  label: string
  to: string
  icon: typeof Coffee
  end: boolean
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `relative flex items-center gap-3 rounded-[6px] px-2.5 py-2.5 text-[9px] font-medium transition ${
          isActive
            ? 'bg-[#e8f4ee] text-[#117657]'
            : 'text-[#6f756f] hover:bg-[#f5f7f4] hover:text-[#303530]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="size-[15px]" strokeWidth={1.7} />
          <span className="flex-1">{label}</span>
          {isActive && <span className="size-1 rounded-full bg-[#14805d]" />}
        </>
      )}
    </NavLink>
  )
}
