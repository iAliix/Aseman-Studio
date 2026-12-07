import { useRef, useState, type FormEvent } from 'react'
import { ImagePlus, Star, X } from 'lucide-react'
import { formatNumber, useLocale } from '@/lib/localization'
import {
  productCategories,
  productStatuses,
  productText,
  type Product,
  type ProductCategory,
  type ProductStatus
} from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Modal, Tip } from '@/components/ui/overlays'
import { ProductPhoto } from './ProductMedia'

const imageLimit = 5
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

async function prepareImage(file: File): Promise<string> {
  if (!imageTypes.includes(file.type) || file.size > 12 * 1024 * 1024)
    throw new Error('Invalid image')
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image processing unavailable')
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.82)
  } finally {
    bitmap.close()
  }
}

function numberInput(value: string): string {
  return value
    .trim()
    .replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replaceAll('٫', '.')
    .replaceAll('٬', '')
}

type Field = 'name' | 'sku' | 'price' | 'stock'

export function ProductEditor({
  product,
  collection,
  close,
  save,
  restoreFocus
}: {
  product?: Product
  collection: Product[]
  close: () => void
  save: (product: Product) => void
  restoreFocus: () => void
}): React.JSX.Element {
  const { t, language } = useLocale()
  const [images, setImages] = useState(product?.images ?? [])
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [imageError, setImageError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const imageInput = useRef<HTMLInputElement>(null)

  async function addImages(files: File[]): Promise<void> {
    if (!files.length || busy) return
    const free = imageLimit - images.length
    if (free === 0) {
      setImageError('catalog.tooManyImages')
      return
    }
    setBusy(true)
    setImageError(files.length > free ? 'catalog.tooManyImages' : '')
    const results = await Promise.allSettled(files.slice(0, free).map(prepareImage))
    const prepared = results.flatMap((result) =>
      result.status === 'fulfilled' ? [result.value] : []
    )
    setImages((current) => [...current, ...prepared].slice(0, imageLimit))
    if (prepared.length !== results.length) setImageError('catalog.imageError')
    setBusy(false)
  }

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const sku = String(data.get('sku')).trim()
    const price = numberInput(String(data.get('price')))
    const stock = numberInput(String(data.get('stock')))
    const description = String(data.get('description')).trim()
    const next: Partial<Record<Field, string>> = {}
    if (!name) next.name = 'catalog.nameRequired'
    if (!sku) next.sku = 'catalog.skuRequired'
    else if (
      collection.some(
        (entry) => entry.id !== product?.id && entry.sku.toUpperCase() === sku.toUpperCase()
      )
    )
      next.sku = 'catalog.skuDuplicate'
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(price)) next.price = 'catalog.priceInvalid'
    if (!/^\d{1,6}$/.test(stock)) next.stock = 'catalog.stockInvalid'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      const field = form.elements.namedItem(first)
      if (field instanceof HTMLElement) field.focus()
      return
    }

    function updateText(current: Product['name'] | undefined, text: string): Product['name'] {
      if (current && typeof current === 'object') return { ...current, [language]: text }
      return text
    }

    const category = data.get('category') as ProductCategory
    save({
      id: product?.id ?? crypto.randomUUID(),
      name: updateText(product?.name, name),
      category,
      sku,
      price: Number(price),
      stock: Number(stock),
      description: updateText(product?.description, description),
      status: data.get('status') as ProductStatus,
      images,
      specs: product?.specs ?? [],
      descriptor: product?.category === category ? product.descriptor : undefined,
      addedAt: product?.addedAt ?? Date.now()
    })
  }

  function field(
    key: Field,
    label: string,
    value: string | number,
    settings: { maxLength: number; inputMode?: 'decimal' | 'numeric'; dir?: 'auto' | 'ltr' }
  ): React.JSX.Element {
    return (
      <label className="catalog-form-field">
        {label}
        <input
          name={key}
          defaultValue={value}
          required
          aria-invalid={Boolean(errors[key])}
          aria-describedby={errors[key] ? `catalog-error-${key}` : undefined}
          autoComplete="off"
          onChange={() => {
            if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
          }}
          {...settings}
        />
        {errors[key] && (
          <small id={`catalog-error-${key}`} className="catalog-form-error">
            {t(errors[key])}
          </small>
        )}
      </label>
    )
  }

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={t(product ? 'catalog.edit' : 'catalog.add')}
      description={t(product ? 'catalog.editDescription' : 'catalog.newDescription')}
      className="catalog-editor"
      onCloseAutoFocus={(event) => {
        event.preventDefault()
        restoreFocus()
      }}
    >
      <form className="catalog-form" onSubmit={submit} noValidate>
        <div className="catalog-editor-body">
          <div className="catalog-form-fields">
            {field('name', t('catalog.name'), product ? productText(product.name, language) : '', {
              maxLength: 80,
              dir: 'auto'
            })}
            {field('sku', t('catalog.sku'), product?.sku ?? '', { maxLength: 48, dir: 'ltr' })}
            <label className="catalog-form-field">
              {t('catalog.category')}
              <select name="category" defaultValue={product?.category ?? 'audio'}>
                {productCategories.map((category) => (
                  <option value={category} key={category}>
                    {t(`catalog.categories.${category}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="catalog-form-field">
              {t('status')}
              <select name="status" defaultValue={product?.status ?? 'draft'}>
                {productStatuses.map((status) => (
                  <option value={status} key={status}>
                    {t(`catalog.statuses.${status}`)}
                  </option>
                ))}
              </select>
            </label>
            {field(
              'price',
              t('catalog.sellingPrice'),
              product
                ? formatNumber(product.price, language, {
                    useGrouping: false,
                    maximumFractionDigits: 2
                  })
                : '',
              {
                maxLength: 14,
                inputMode: 'decimal',
                dir: 'ltr'
              }
            )}
            {field(
              'stock',
              t('catalog.stockQuantity'),
              formatNumber(product?.stock ?? 0, language, { useGrouping: false }),
              {
                maxLength: 8,
                inputMode: 'numeric',
                dir: 'ltr'
              }
            )}
            <label className="catalog-form-field catalog-form-description">
              {t('catalog.description')}
              <textarea
                name="description"
                defaultValue={product ? productText(product.description, language) : ''}
                dir="auto"
                maxLength={1500}
                rows={3}
              />
            </label>
          </div>

          <section className="catalog-upload" aria-label={t('catalog.images')}>
            <h3>{t('catalog.images')}</h3>
            <button
              type="button"
              className="catalog-dropzone"
              aria-label={t('catalog.addImages')}
              data-dragging={dragging}
              aria-busy={busy}
              onClick={() => imageInput.current?.click()}
              onDragOver={(event) => {
                event.preventDefault()
                event.dataTransfer.dropEffect = 'copy'
                setDragging(true)
              }}
              onDragLeave={(event) => {
                if (
                  !(event.relatedTarget instanceof Node) ||
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  setDragging(false)
              }}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                void addImages(Array.from(event.dataTransfer.files))
              }}
            >
              <ImagePlus size={20} />
              <span>
                <strong>{t(busy ? 'catalog.imageProcessing' : 'catalog.dropImages')}</strong>
                <small>{t('catalog.imageLimits')}</small>
              </span>
            </button>
            <input
              ref={imageInput}
              type="file"
              accept={imageTypes.join(',')}
              multiple
              hidden
              onChange={(event) => {
                void addImages(Array.from(event.currentTarget.files ?? []))
                event.currentTarget.value = ''
              }}
            />
            {imageError && (
              <p className="catalog-form-error" role="alert">
                {t(imageError)}
              </p>
            )}
            {!!images.length && (
              <div className="catalog-upload-previews">
                {images.map((src, index) => (
                  <div className="catalog-upload-tile" key={`${src.slice(-36)}-${index}`}>
                    <ProductPhoto src={src} thumbnail eager />
                    {index === 0 ? (
                      <span className="catalog-primary-preview">{t('catalog.primary')}</span>
                    ) : (
                      <Tip label={t('catalog.makePrimary', { index: index + 1 })}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="catalog-primary-choose"
                          aria-label={t('catalog.makePrimary', { index: index + 1 })}
                          onClick={() =>
                            setImages([src, ...images.filter((_, position) => position !== index)])
                          }
                        >
                          <Star size={13} />
                        </Button>
                      </Tip>
                    )}
                    <Tip label={t('catalog.removeImage', { index: index + 1 })}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="catalog-remove-image"
                        aria-label={t('catalog.removeImage', { index: index + 1 })}
                        onClick={() =>
                          setImages(images.filter((_, position) => position !== index))
                        }
                      >
                        <X size={13} />
                      </Button>
                    </Tip>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
        <div className="dialog-actions catalog-editor-footer">
          <Button variant="outline" onClick={close}>
            {t('catalog.cancel')}
          </Button>
          <Button type="submit" disabled={busy}>
            {t(product ? 'catalog.save' : 'catalog.add')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
