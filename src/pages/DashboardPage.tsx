import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Coffee,
  Download,
  PackageX,
  ReceiptText,
  ShoppingBag,
  WalletCards,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { DashboardData, OrderStatus, PaymentStatus } from '../types'

const dashboardNow = new Date()
const fallbackWeekly = Array.from({ length: 7 }, (_, index) => ({
  date: new Date(
    dashboardNow.getTime() - (6 - index) * 86_400_000,
  ).toISOString(),
  revenue: 0,
  transactions: 0,
}))
const dashboardDateLabel = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'full',
}).format(dashboardNow)

export function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api
      .dashboard()
      .then((result) => {
        if (active) {
          setDashboard(result)
          setPageError(null)
        }
      })
      .catch((error) => {
        if (active) setPageError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [])

  const weekly = useMemo(
    () =>
      dashboard?.weekly ?? fallbackWeekly,
    [dashboard],
  )
  const chartMaximum = Math.max(1, ...weekly.map((day) => day.revenue))
  const chartPoints = weekly.map((day, index) => ({
    x: 50 + (index * 625) / Math.max(1, weekly.length - 1),
    y: 215 - (day.revenue / chartMaximum) * 155,
    ...day,
  }))
  const pointString = chartPoints.map((point) => `${point.x},${point.y}`).join(' ')
  const areaPath = `M ${pointString.replaceAll(' ', ' L ')} L 675 215 L 50 215 Z`
  const weeklyRevenue = weekly.reduce((total, day) => total + day.revenue, 0)
  const metrics = dashboard?.metrics

  return (
    <div className="min-h-screen bg-[#fbfbfa]">
      <header className="flex min-h-15 items-center justify-between border-b border-[#e9ebe7] bg-white px-4 sm:px-7">
        <div className="flex items-center gap-2 text-[10px] text-[#7b817b]">
          <span>Workspace</span>
          <span className="text-[#b8bdb8]">›</span>
          <span className="font-semibold text-[#303430]">Dashboard</span>
        </div>
        <div className="hidden items-center gap-3 text-[9px] text-[#777d77] sm:flex">
           <span>{dashboardDateLabel}</span>
          <span className="h-4 w-px bg-[#e3e6e2]" />
          <span className="rounded border border-[#e3e6e2] px-2 py-1 text-[7px] tracking-wider uppercase">
             Data live
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-[1320px] px-4 py-7 sm:px-7 lg:py-9">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[8px] font-bold tracking-[0.17em] text-[#14805d] uppercase">
              <span className="h-px w-4 bg-[#14805d]" />
              Performa kedai
            </p>
            <h1 className="mt-3 text-[30px] leading-none font-medium tracking-[-0.045em] text-[#202320] sm:text-[36px]">
              Ringkasan penjualan
            </h1>
            <p className="mt-3 text-[10px] text-[#868b86]">
              Lihat pencapaian hari ini dan tentukan langkah operasional berikutnya.
            </p>
          </div>
          <div className="flex gap-2">
             <a
               href={api.reportExportUrl('day')}
               className="inline-flex h-10 items-center gap-2 rounded-[7px] border border-[#dfe3df] bg-white px-3.5 text-[9px] font-semibold text-[#3f443f] transition hover:border-[#aeb6ae]"
             >
               <Download className="size-3.5" />
               Unduh laporan
             </a>
            <Link
              to="/pos"
              className="inline-flex h-10 items-center gap-2 rounded-[7px] bg-[#171a17] px-4 text-[9px] font-semibold text-white transition hover:bg-[#14805d]"
            >
              <span className="text-base leading-none">+</span>
              Buka POS
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-end gap-2 border-y border-[#eceeeb] py-3">
           <span className="mr-1 text-[9px] text-[#858b85]">{dashboardDateLabel}</span>
          <button type="button" className="dashboard-filter">
            <CalendarDays className="size-3.5" />
            Hari ini
            <ChevronDown className="ml-4 size-3" />
          </button>
          <button type="button" className="dashboard-filter">
            <WalletCards className="size-3.5" />
            Semua metode
            <ChevronDown className="ml-3 size-3" />
          </button>
        </div>

        {pageError && (
          <p className="mt-4 rounded-[8px] bg-red-50 px-4 py-3 text-[9px] font-semibold text-red-700">
            {pageError}
          </p>
        )}

        <section className="mt-5 grid overflow-hidden rounded-[12px] border border-[#e5e8e4] bg-white sm:grid-cols-2 md:grid-cols-4">
          <SummaryMetric
            label="Penjualan hari ini"
             value={formatCurrency(metrics?.revenue ?? 0)}
             change={`${(metrics?.revenueChange ?? 0) >= 0 ? '+' : ''}${metrics?.revenueChange ?? 0}%`}
            comparison="dibanding kemarin"
            icon={WalletCards}
          />
          <SummaryMetric
            label="Transaksi"
             value={String(metrics?.transactions ?? 0)}
             change={`${(metrics?.transactionChange ?? 0) >= 0 ? '+' : ''}${metrics?.transactionChange ?? 0} transaksi`}
            comparison="dibanding kemarin"
            icon={ReceiptText}
          />
          <SummaryMetric
            label="Rata-rata pesanan"
             value={formatCurrency(metrics?.averageOrder ?? 0)}
             change={`${(metrics?.averageOrderChange ?? 0) >= 0 ? '+' : ''}${metrics?.averageOrderChange ?? 0}%`}
            comparison="dibanding kemarin"
            icon={ShoppingBag}
          />
          <SummaryMetric
            label="Produk terjual"
             value={String(metrics?.productsSold ?? 0)}
             change={`${(metrics?.productsChange ?? 0) >= 0 ? '+' : ''}${metrics?.productsChange ?? 0} item`}
            comparison="dibanding kemarin"
            icon={Coffee}
          />
        </section>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_0.75fr]">
          <section className="rounded-[12px] border border-[#e5e8e4] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-[12px] font-semibold text-[#292d29]">Tren penjualan</h2>
                <p className="mt-1 text-[9px] text-[#858b85]">Minggu ini dibanding minggu lalu</p>
              </div>
              <div className="flex rounded-[7px] border border-[#e4e7e3] bg-[#fafbf9] p-0.5 text-[8px]">
                <button type="button" className="rounded-[5px] bg-white px-3 py-2 font-semibold text-[#252925] shadow-sm">
                  Omzet
                </button>
                <button type="button" className="px-3 py-2 text-[#888e88]">Transaksi</button>
              </div>
            </div>
            <div className="mt-5 flex items-end gap-3">
               <p className="text-[22px] font-medium tracking-[-0.035em] text-[#242824]">
                 {formatCurrency(weeklyRevenue)}
               </p>
               <span className="mb-0.5 rounded-sm bg-[#e7f5ed] px-2 py-1 text-[8px] font-semibold text-[#14805d]">
                 7 hari
              </span>
              <span className="mb-1 text-[8px] text-[#8b918b]">vs minggu lalu</span>
            </div>

            <div className="mt-5 h-[230px] w-full">
              <svg viewBox="0 0 700 250" className="size-full overflow-visible" role="img" aria-label="Grafik omzet mingguan">
                <defs>
                  <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#14805D" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#14805D" stopOpacity="0.015" />
                  </linearGradient>
                </defs>
                {[35, 90, 145, 200].map((y) => (
                  <line
                    key={y}
                    x1="48"
                    x2="680"
                    y1={y}
                    y2={y}
                    stroke="#E8EBE7"
                    strokeDasharray="4 5"
                  />
                ))}
                 <path
                   d={areaPath}
                   fill="url(#salesFill)"
                 />
                 <polyline
                   points={pointString}
                   fill="none"
                   stroke="#14805D"
                   strokeWidth="2.5"
                 />
                 {chartPoints.map((point) => (
                   <circle
                     key={point.date}
                     cx={point.x}
                     cy={point.y}
                     r="3.5"
                     fill="white"
                     stroke="#14805D"
                     strokeWidth="2"
                   />
                 ))}
                 {chartPoints.map((point) => (
                   <text
                     key={`label-${point.date}`}
                     x={point.x}
                     y="240"
                    textAnchor="middle"
                    fill="#8B918B"
                    fontSize="8"
                   >
                     {new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(
                       new Date(point.date),
                     )}
                   </text>
                 ))}
                 <text x="4" y="39" fill="#8B918B" fontSize="8">
                   {formatCompactCurrency(chartMaximum)}
                 </text>
                 <text x="15" y="204" fill="#8B918B" fontSize="8">Rp0</text>
              </svg>
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3 text-[8px]">
              <div className="flex gap-4 text-[#7c827c]">
                <span className="flex items-center gap-2">
                  <span className="h-0.5 w-3 bg-[#14805d]" />
                  20—25 Nov
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-px w-3 border-t border-dashed border-[#b9c0ba]" />
                  14—19 Nov
                </span>
              </div>
              <Link to="/admin/reports" className="flex items-center gap-1 font-semibold text-[#14805d]">
                Lihat data grafik <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </section>

          <section className="rounded-[12px] border border-[#e5e8e4] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[12px] font-semibold text-[#292d29]">Menu terlaris</h2>
                <p className="mt-1 text-[9px] text-[#858b85]">Kontribusi omzet hari ini</p>
              </div>
              <span className="text-[7px] text-[#989e98]">01—05</span>
            </div>
            <div className="mt-6 space-y-5">
                 {(dashboard?.bestSellers ?? []).map((product, index) => (
                 <div key={product.productId}>
                   <div className="flex items-center gap-3 text-[8px]">
                     <span className="w-3 text-[#9aa09a]">{String(index + 1).padStart(2, '0')}</span>
                     <span className="flex-1 font-medium text-[#363a36]">{product.name}</span>
                     <span className="font-medium text-[#363a36]">
                       {formatCurrency(product.revenue)}
                     </span>
                  </div>
                  <div className="mt-2 ml-6 h-1 overflow-hidden rounded-full bg-[#eceeeb]">
                    <div
                      className={`h-full rounded-full ${index === 0 ? 'bg-[#14805d]' : 'bg-[#c8cdca]'}`}
                       style={{
                         width: `${Math.max(
                           5,
                           (product.revenue /
                             Math.max(1, dashboard?.bestSellers[0]?.revenue ?? 1)) *
                             100,
                         )}%`,
                       }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-7 flex items-center gap-2 border-t border-[#eceeeb] pt-4 text-[8px] text-[#7d837d]">
              <ArrowUpRight className="size-3 text-[#14805d]" />
               {dashboard?.bestSellers[0]?.name ?? 'Belum ada penjualan'} memimpin omzet hari
               ini.
            </p>
          </section>
        </div>

        <section className="mt-5 grid gap-4 rounded-[12px] border border-[#e5e8e4] bg-[#f7f7f4] p-5 sm:grid-cols-[0.8fr_1.4fr_auto] sm:items-center">
          <div>
            <p className="text-[10px] font-semibold text-[#303430]">Target penjualan hari ini</p>
             <p className="mt-1 text-[8px] text-[#858b85]">
               {formatCurrency(dashboard?.target.remaining ?? 0)} lagi menuju target.
             </p>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-[8px]">
               <span className="text-[#4e544e]">
                 {formatCurrency(dashboard?.target.current ?? 0)} /{' '}
                 {formatCurrency(dashboard?.target.target ?? 0)}
               </span>
               <span className="font-semibold text-[#14805d]">
                 {(dashboard?.target.percentage ?? 0).toFixed(1)}%
               </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#e1e4e0]">
               <div
                 className="h-full rounded-full bg-[#14805d]"
                 style={{ width: `${dashboard?.target.percentage ?? 0}%` }}
               />
            </div>
          </div>
          <Link to="/admin/reports" className="flex items-center gap-1 text-[8px] font-semibold text-[#14805d]">
            Lihat target <ArrowRight className="size-3" />
          </Link>
        </section>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
          <section className="overflow-hidden rounded-[12px] border border-[#e5e8e4] bg-white">
            <div className="flex items-center justify-between border-b border-[#eceeeb] px-5 py-4">
              <div>
                <h2 className="text-[11px] font-semibold text-[#292d29]">Transaksi terbaru</h2>
                <p className="mt-1 text-[8px] text-[#858b85]">Pesanan dari customer dan kasir</p>
              </div>
              <Link to="/pos" className="text-[8px] font-semibold text-[#14805d]">Lihat semua</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="bg-[#fafbf9] text-[7px] font-semibold tracking-wide text-[#8a908a] uppercase">
                    <th className="px-5 py-3">Pesanan</th>
                    <th className="px-4 py-3">Pelanggan</th>
                    <th className="px-4 py-3">Tipe</th>
                    <th className="px-4 py-3">Pembayaran</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                   {(dashboard?.recentOrders ?? []).map((order) => {
                     const status = orderStatusLabel(order.status, order.paymentStatus)
                     return (
                     <tr key={order.code} className="border-t border-[#eef0ed] text-[9px]">
                       <td className="px-5 py-3.5 font-semibold text-[#2d312d]">
                         #{order.code}
                       </td>
                       <td className="px-4 py-3.5 text-[#555b55]">{order.customerName}</td>
                       <td className="px-4 py-3.5 text-[#7b817b]">
                         {order.table ?? (order.orderType === 'dine-in' ? 'Dine-in' : 'Takeaway')}
                       </td>
                       <td className="px-4 py-3.5 text-[#555b55]">
                         {order.payment === 'qris' ? 'QRIS' : 'Tunai'}
                       </td>
                       <td className="px-4 py-3.5">
                         <span
                           className={`rounded-sm px-2 py-1 text-[7px] font-semibold ${
                             status === 'Selesai'
                               ? 'bg-[#e8f5ee] text-[#14805d]'
                               : status === 'Diproses'
                                 ? 'bg-[#edf3f8] text-[#47708f]'
                                : 'bg-[#fbf0df] text-[#9a6629]'
                          }`}
                        >
                           {status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-[#2d312d]">
                         {formatCurrency(order.total)}
                       </td>
                     </tr>
                     )
                   })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-[12px] border border-[#e5e8e4] bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[11px] font-semibold text-[#292d29]">Stok menipis</h2>
                <p className="mt-1 text-[8px] text-[#858b85]">Produk perlu segera diisi</p>
              </div>
              <PackageX className="size-4 text-[#bd6e45]" />
            </div>
            <div className="mt-5 space-y-4">
               {(dashboard?.lowStock ?? []).map((product) => (
                  <div key={product.id} className="flex items-center gap-3">
                    <img src={product.image} alt="" className="size-9 rounded-[7px] object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[9px] font-semibold text-[#343834]">{product.shortName}</p>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#eceeeb]">
                        <div className="h-full rounded-full bg-[#bd6e45]" style={{ width: `${product.stock * 8}%` }} />
                      </div>
                    </div>
                    <span className="text-[8px] font-semibold text-[#a05e3c]">{product.stock} unit</span>
                  </div>
                ))}
            </div>
            <Link
              to="/admin/inventory"
              className="mt-5 flex items-center justify-center gap-1 border-t border-[#eceeeb] pt-4 text-[8px] font-semibold text-[#14805d]"
            >
              Buka inventori <ArrowRight className="size-3" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}

function orderStatusLabel(status?: OrderStatus, paymentStatus?: PaymentStatus) {
  if (paymentStatus !== 'paid') return 'Menunggu bayar'
  if (status === 'completed') return 'Selesai'
  if (status === 'processing') return 'Diproses'
  if (status === 'ready') return 'Siap'
  return 'Baru'
}

function formatCompactCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

function SummaryMetric({
  label,
  value,
  change,
  comparison,
  icon: Icon,
}: {
  label: string
  value: string
  change: string
  comparison: string
  icon: typeof Coffee
}) {
  return (
    <div className="border-b border-[#e8ebe7] p-5 last:border-b-0 sm:nth-[2]:border-b-0 sm:nth-[odd]:border-r md:border-r md:border-b-0 md:last:border-r-0">
      <div className="flex items-start justify-between">
        <p className="text-[8px] font-medium text-[#7f857f]">{label}</p>
        <Icon className="size-3.5 text-[#656b65]" strokeWidth={1.5} />
      </div>
      <p className="mt-4 text-[18px] font-medium tracking-[-0.035em] text-[#222622] lg:text-[20px] xl:text-[23px]">{value}</p>
      <p className="mt-2 text-[8px] font-medium text-[#14805d]">↗ {change}</p>
      <p className="mt-0.5 text-[7px] text-[#929792]">{comparison}</p>
    </div>
  )
}
