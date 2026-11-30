import {
  ArrowDownToLine,
  CalendarDays,
  ChevronDown,
  Coffee,
  CreditCard,
  FileBarChart,
  ReceiptText,
  TrendingUp,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, errorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { ReportData, ReportPeriod } from '../types'

const periods: ReportPeriod[] = ['day', 'week', 'month']
const periodLabels: Record<ReportPeriod, string> = {
  day: 'Hari ini',
  week: '7 hari terakhir',
  month: 'Bulan ini',
}

export function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>('month')
  const [report, setReport] = useState<ReportData | null>(null)
  const [pageError, setPageError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void api
      .reports(period)
      .then((result) => {
        if (active) {
          setReport(result)
          setPageError(null)
        }
      })
      .catch((error) => {
        if (active) setPageError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [period])

  const maximumCategory = Math.max(
    1,
    ...(report?.categories.map((category) => category.revenue) ?? []),
  )

  return (
    <div>
      <header className="border-b border-black/6 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-[-0.04em] text-ink sm:text-2xl">
              Laporan penjualan
            </h1>
            <p className="mt-1 text-[10px] text-ink-muted">
              Analisis performa operasional Kopi Laju
            </p>
          </div>
          <a
            href={api.reportExportUrl(period)}
            className="dark-button px-4 py-3 text-[10px]"
          >
            <ArrowDownToLine className="size-4" />
            Ekspor CSV
          </a>
        </div>
      </header>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-3 rounded-[18px] border border-black/5 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-sage text-forest">
              <CalendarDays className="size-4" />
            </span>
            <div>
              <p className="text-[8px] font-bold text-ink-muted uppercase">Periode laporan</p>
               <p className="mt-0.5 text-[10px] font-extrabold text-ink">
                 {periodLabels[period]}
               </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setPeriod(
                periods[(periods.indexOf(period) + 1) % periods.length] ?? 'month',
              )
            }
            className="flex items-center gap-2 rounded-xl bg-sage px-3 py-2.5 text-[9px] font-bold text-forest"
          >
            {periodLabels[period]} <ChevronDown className="size-3" />
          </button>
        </div>

        {pageError && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[9px] font-semibold text-red-700">
            {pageError}
          </p>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
             {
               label: 'Pendapatan kotor',
               value: formatCurrency(report?.summary.grossRevenue ?? 0),
               icon: TrendingUp,
             },
             {
               label: 'Transaksi selesai',
               value: String(report?.summary.completedTransactions ?? 0),
               icon: ReceiptText,
             },
             {
               label: 'Pembayaran QRIS',
               value: formatCurrency(report?.summary.qrisRevenue ?? 0),
               icon: CreditCard,
             },
             {
               label: 'Produk terjual',
               value: String(report?.summary.productsSold ?? 0),
               icon: Coffee,
             },
          ].map((item) => (
            <div key={item.label} className="rounded-[18px] border border-black/5 bg-white p-4">
              <item.icon className="size-4 text-forest" />
              <p className="mt-3 text-[8px] font-bold text-ink-muted uppercase">{item.label}</p>
              <p className="mt-1 text-xl font-extrabold tracking-tight text-ink">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
          <section className="rounded-[22px] border border-black/5 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-extrabold text-ink">Penjualan per kategori</p>
                <p className="mt-1 text-[9px] text-ink-muted">Kontribusi pendapatan bulan ini</p>
              </div>
              <FileBarChart className="size-4 text-ink-muted" />
            </div>
            <div className="mt-7 space-y-5">
               {(report?.categories ?? []).map((category) => (
                 <div key={category.label}>
                   <div className="mb-2 flex items-center justify-between text-[10px]">
                     <span className="font-extrabold text-ink">{category.label}</span>
                     <span className="font-bold text-ink-muted">
                       {formatCurrency(category.revenue)}
                     </span>
                   </div>
                   <div className="h-2 overflow-hidden rounded-full bg-sage">
                     <div
                       className="h-full rounded-full bg-forest"
                       style={{
                         width: `${Math.max(4, (category.revenue / maximumCategory) * 100)}%`,
                       }}
                     />
                   </div>
                 </div>
               ))}
            </div>
          </section>

          <section className="rounded-[22px] bg-ink p-5 text-cream sm:p-6">
            <p className="text-sm font-extrabold">Insight bulan ini</p>
            <p className="mt-1 text-[9px] text-cream/40">Dihitung dari data transaksi</p>
            <div className="mt-6 space-y-3">
               {[
                 ['Jam paling ramai', report?.insights.peakHour ?? '—'],
                 [
                   'Menu terlaris',
                   report
                     ? `${report.insights.bestSeller} · ${report.insights.bestSellerQuantity}`
                     : '—',
                 ],
                 ['Porsi QRIS', `${report?.insights.qrisShare ?? 0}%`],
                 ['Periode', periodLabels[period]],
               ].map(([label, value], index) => (
                <div key={label} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                  <span className="grid size-7 place-items-center rounded-lg bg-lime text-[9px] font-extrabold text-ink">
                    {index + 1}
                  </span>
                  <span className="flex-1 text-[9px] text-cream/45">{label}</span>
                  <span className="text-[10px] font-extrabold text-cream">{value}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
