import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Pencil, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { formatNumber, useLocale } from '@/lib/localization'
import { formatPrice, productText, type Product } from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Modal, Tip } from '@/components/ui/overlays'
import {
  ProductMenu,
  ProductPhoto,
  ProductStatusBadge,
  ProductStock,
  type ProductActions
} from './ProductMedia'

function ProductGallery({ product }: { product: Product }): React.JSX.Element {
  const { t, language, direction } = useLocale()
  const [active, setActive] = useState(0)
  const [enlarged, setEnlarged] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const name = productText(product.name, language)
  const count = product.images.length
  const index = Math.max(0, Math.min(active, count - 1))
  const image = product.images[index]
  const alt = t('catalog.imageAlt', { name, index: index + 1 })

  function change(offset: number): void {
    setActive((index + offset + count) % count)
  }

  return (
    <div className="catalog-gallery">
      {image ? (
        <button
          className="catalog-hero-photo"
          ref={trigger}
          aria-label={t('catalog.enlarge')}
          onClick={() => setEnlarged(true)}
        >
          <ProductPhoto src={image} alt={alt} eager />
          <span className="catalog-zoom-icon">
            <Maximize2 size={15} />
          </span>
        </button>
      ) : (
        <div className="catalog-hero-photo">
          <ProductPhoto eager />
        </div>
      )}
      {count > 1 && (
        <div className="catalog-gallery-tray">
          {product.images.map((src, photo) => (
            <button
              key={`${src.slice(-36)}-${photo}`}
              aria-label={t('catalog.showImage', { index: photo + 1 })}
              aria-pressed={index === photo}
              onClick={() => setActive(photo)}
            >
              <ProductPhoto src={src} thumbnail eager />
            </button>
          ))}
        </div>
      )}
      <Modal
        open={enlarged}
        onOpenChange={setEnlarged}
        title={name}
        description={t('catalog.gallery')}
        className="catalog-lightbox"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          trigger.current?.focus()
        }}
      >
        <div
          className="catalog-lightbox-content"
          onKeyDown={(event) => {
            if (count < 2 || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return
            event.preventDefault()
            change((event.key === 'ArrowRight' ? 1 : -1) * (direction === 'rtl' ? -1 : 1))
          }}
        >
          <div className="catalog-enlarged-photo">
            <ProductPhoto src={image} alt={alt} eager />
          </div>
          {count > 1 && (
            <div className="catalog-lightbox-navigation">
              <Button
                variant="outline"
                size="icon"
                aria-label={t('catalog.previousPhoto')}
                onClick={() => change(-1)}
              >
                <ChevronLeft className="mirror-rtl" size={17} />
              </Button>
              <span>{t('catalog.photoCount', { current: index + 1, total: count })}</span>
              <Button
                variant="outline"
                size="icon"
                aria-label={t('catalog.nextPhoto')}
                onClick={() => change(1)}
              >
                <ChevronRight className="mirror-rtl" size={17} />
              </Button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}

export function ProductDrawer({
  product,
  close,
  actions
}: {
  product: Product
  close: () => void
  actions: ProductActions
}): React.JSX.Element {
  const { t, language, direction } = useLocale()
  const reduce = useReducedMotion()
  const panel = useRef<HTMLElement>(null)
  const name = productText(product.name, language)
  const offset = direction === 'rtl' ? -16 : 16

  useEffect(() => panel.current?.focus({ preventScroll: true }), [])

  return (
    <motion.aside
      ref={panel}
      tabIndex={-1}
      aria-labelledby="catalog-detail-heading"
      className="detail-panel catalog-detail"
      initial={reduce ? false : { opacity: 0, x: offset }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: reduce ? 0 : offset }}
      transition={{ duration: reduce ? 0 : 0.18, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div className="detail-chrome">
        <strong id="catalog-detail-heading">{t('catalog.details')}</strong>
        <ProductMenu product={product} actions={actions} className="catalog-drawer-menu" />
        <Tip label={t('closeDetailsShortcut')}>
          <Button variant="ghost" size="icon" aria-label={t('closeDetails')} onClick={close}>
            <X size={17} />
          </Button>
        </Tip>
      </div>
      <div className="detail-scroll catalog-detail-scroll">
        <ProductGallery key={product.id} product={product} />
        <div className="catalog-detail-intro">
          <div>
            <p>{t(`catalog.categories.${product.category}`)}</p>
            <h2>
              <bdi>{name}</bdi>
            </h2>
          </div>
          <bdi className="catalog-detail-price">{formatPrice(product.price, language)}</bdi>
        </div>
        <div className="catalog-detail-stock">
          <ProductStock stock={product.stock} />
          <ProductStatusBadge status={product.status} />
        </div>
        <dl className="catalog-detail-facts">
          <div>
            <dt>{t('catalog.sku')}</dt>
            <dd>
              <bdi dir="ltr" className="mono">
                {product.sku}
              </bdi>
            </dd>
          </div>
          <div>
            <dt>{t('catalog.stockQuantity')}</dt>
            <dd>{formatNumber(product.stock, language)}</dd>
          </div>
        </dl>
        {productText(product.description, language) && (
          <section className="catalog-detail-section">
            <h3>{t('catalog.description')}</h3>
            <p dir="auto">{productText(product.description, language)}</p>
          </section>
        )}
        {!!product.specs.length && (
          <section className="catalog-detail-section">
            <h3>{t('catalog.specifications')}</h3>
            <dl className="catalog-specs">
              {product.specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{t(`catalog.specs.${label}`)}</dt>
                  <dd>
                    <bdi>{productText(value, language)}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
      <div className="catalog-detail-footer">
        <Button variant="outline" onClick={actions.edit}>
          <Pencil size={15} />
          {t('catalog.edit')}
        </Button>
      </div>
    </motion.aside>
  )
}
