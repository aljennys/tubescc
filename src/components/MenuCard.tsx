import { motion } from 'motion/react'
import { Plus, Star } from 'lucide-react'
import { formatCurrency } from '../lib/format'
import type { Product } from '../types'

interface MenuCardProps {
  product: Product
  onSelect: (product: Product) => void
  compact?: boolean
}

export function MenuCard({ product, onSelect, compact = false }: MenuCardProps) {
  const unavailable = product.stock <= 0

  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.26 }}
      disabled={unavailable}
      className="menu-card group flex h-full w-full flex-col text-left disabled:cursor-not-allowed disabled:opacity-65"
      onClick={() => onSelect(product)}
      aria-label={
        unavailable ? `${product.name} sedang habis` : `Lihat detail ${product.name}`
      }
    >
      <span
        className={`relative block w-full overflow-hidden bg-sage ${
          compact ? 'aspect-[1.1]' : 'aspect-[4/3]'
        }`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="size-full object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent" />
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 rounded-[7px] bg-cream/92 px-2 py-1 text-[7px] font-bold tracking-[0.1em] text-ink uppercase backdrop-blur">
            {product.badge}
          </span>
        )}
        <span
          className={`absolute right-2.5 bottom-2.5 grid min-h-9 min-w-9 place-items-center rounded-full text-white shadow-[0_6px_18px_rgba(100,55,32,0.22)] transition duration-300 ${
            unavailable
              ? 'bg-ink/65 px-2 text-[7px] font-bold uppercase'
              : 'bg-lime group-hover:rotate-90 group-hover:scale-105'
          }`}
        >
          {unavailable ? 'Habis' : <Plus className="size-4" strokeWidth={2.4} />}
        </span>
      </span>

      <span className="flex flex-1 flex-col p-3 sm:p-4">
        <span className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[7px] font-bold tracking-[0.13em] text-forest/75 uppercase sm:text-[8px]">
            {product.category}
          </span>
          <span className="flex items-center gap-1 text-[8px] font-bold text-ink-muted">
            <Star className="size-2.5 fill-amber text-amber" />
            {product.rating}
          </span>
        </span>
        <span className="font-display text-[13px] leading-4 font-bold tracking-[-0.02em] text-ink sm:text-base sm:leading-5">
          {product.name}
        </span>
        {!compact && (
          <span className="mt-1.5 line-clamp-2 min-h-8 text-[9px] leading-4 text-ink-muted sm:text-[10px]">
            {product.description}
          </span>
        )}
        <span className="mt-auto pt-3 text-[10px] font-bold text-forest sm:text-xs">
          {formatCurrency(product.price)}
        </span>
      </span>
    </motion.button>
  )
}
