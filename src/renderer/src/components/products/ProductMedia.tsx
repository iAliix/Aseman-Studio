import { useState } from 'react'
import { Copy, ImageOff, MoreHorizontal, Pencil, SquareArrowUpRight, Trash2 } from 'lucide-react'
import { useLocale } from '@/lib/localization'
import { availability, productText, type Product } from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Menu, MenuItem } from '@/components/ui/overlays'

export function ProductPhoto({
  src,
  alt = '',
  eager = false,
  thumbnail = false
}: {
  src?: string
  alt?: string
  eager?: boolean
  thumbnail?: boolean
}): React.JSX.Element {
  const { t } = useLocale()
  const [loaded, setLoaded] = useState('')
  const [failed, setFailed] = useState('')
  const absent = !src || failed === src
  return (
    <div className="catalog-photo" data-loading={!absent && loaded !== src}>
      {absent ? (
        <span className="catalog-photo-fallback" aria-hidden={thumbnail || undefined}>
          <ImageOff size={thumbnail ? 15 : 23} />
          {!thumbnail && <span>{t('catalog.noPhoto')}</span>}
        </span>
      ) : (
        <img
          key={src}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          data-ready={loaded === src}
          onLoad={() => setLoaded(src)}
          onError={() => setFailed(src)}
        />
      )}
    </div>
  )
}

export function ProductStock({ stock }: { stock: number }): React.JSX.Element {
  const { t } = useLocale()
  const availabilityKey = availability(stock)
  const tone = { inStock: 'teal', lowStock: 'amber', outOfStock: 'rose' }[availabilityKey]
  return (
    <span className={`status catalog-stock tone-${tone}`}>
      <span />
      {t(`catalog.${availabilityKey}`)}
    </span>
  )
}

export function ProductStatusBadge({ status }: { status: Product['status'] }): React.JSX.Element {
  const { t } = useLocale()
  return (
    <span className="catalog-lifecycle" data-status={status}>
      {t(`catalog.statuses.${status}`)}
    </span>
  )
}

export interface ProductActions {
  open?: () => void
  edit: () => void
  duplicate: () => void
  delete: () => void
}

export function ProductMenu({
  product,
  actions,
  className
}: {
  product: Product
  actions: ProductActions
  className?: string
}): React.JSX.Element {
  const { t, language } = useLocale()
  return (
    <Menu
      trigger={
        <Button
          variant="ghost"
          size="icon"
          className={className}
          aria-label={t('catalog.actions', { name: productText(product.name, language) })}
        >
          <MoreHorizontal size={17} />
        </Button>
      }
    >
      {actions.open && (
        <MenuItem onSelect={actions.open}>
          <SquareArrowUpRight size={14} className="mirror-rtl" />
          {t('catalog.open')}
        </MenuItem>
      )}
      <MenuItem onSelect={actions.edit}>
        <Pencil size={14} />
        {t('catalog.edit')}
      </MenuItem>
      <MenuItem onSelect={actions.duplicate}>
        <Copy size={14} />
        {t('catalog.duplicate')}
      </MenuItem>
      <MenuItem className="catalog-danger-item" onSelect={actions.delete}>
        <Trash2 size={14} />
        {t('catalog.delete')}
      </MenuItem>
    </Menu>
  )
}
