import { Link } from 'react-router-dom'

interface LogoProps {
  light?: boolean
  compact?: boolean
}

export function Logo({ light = false, compact = false }: LogoProps) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 outline-none"
      aria-label="kopilaju — beranda"
    >
      <span
        className={`relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 ${
          light ? 'bg-cream' : 'bg-forest'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={`size-7 ${light ? 'text-forest' : 'text-cream'}`}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12.2 11.2c5-2.4 10.6-.8 12.5 3.3 1.9 4.2-.6 9.3-5.6 11.6-5 2.3-10.6.8-12.5-3.4-1.9-4.1.6-9.3 5.6-11.5Z"
            fill="currentColor"
          />
          <path
            d="M11.3 23.6c2.5-4.4 6.3-7.8 11.4-10.1"
            stroke={light ? '#3F6B52' : '#F4EFE2'}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M25.3 8.3h5M27 12h4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span
          className={`text-[19px] font-bold tracking-[-0.055em] ${
            light ? 'text-cream' : 'text-ink'
          }`}
        >
          kopi<span className="font-display font-bold">laju</span>
          <span className="text-lime">.</span>
        </span>
      )}
    </Link>
  )
}
