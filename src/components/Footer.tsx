import { ArrowUpRight, Camera, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer id="lokasi" className="border-t border-forest/12 bg-[#e1e8dc] text-ink">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.25fr_0.65fr_0.9fr] md:py-14">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-6 text-ink-muted">
            Kopi yang bergerak secepat harimu. Diracik segar, dipesan mudah,
            dinikmati tanpa drama.
          </p>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-forest transition hover:text-lime"
          >
            <Camera className="size-4" />
            @kopilaju.id
          </a>
        </div>
        <div>
          <p className="footer-title text-ink">Jelajahi</p>
          <div className="mt-4 flex flex-col gap-3">
            <Link to="/menu" className="footer-link">Menu</Link>
            <Link to="/#cerita" className="footer-link">Cerita kami</Link>
            <Link to="/pos" className="footer-link">Demo POS</Link>
            <Link to="/admin" className="footer-link">Dashboard</Link>
          </div>
        </div>
        <div>
          <p className="footer-title text-ink">Temui kami</p>
          <div className="mt-4 flex gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-forest" />
            <div>
              <p className="text-sm leading-6 text-ink-muted">
                Jl. Rasa Cepat No. 17
                <br />
                Bandung, Jawa Barat
              </p>
              <p className="mt-2 text-xs font-bold text-ink">07.00 — 22.00</p>
            </div>
          </div>
          <a href="#top" className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-forest">
            Kembali ke atas <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </div>
      <div className="border-t border-forest/10">
        <div className="page-shell flex flex-col gap-2 py-5 text-[10px] tracking-wide text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Kopi Laju. Prototype experience.</p>
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
            <p>Terhubung melalui GitHub × Vercel.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
