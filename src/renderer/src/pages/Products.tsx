import { useEffect, useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDown,
  ArrowDownWideNarrow,
  ArrowUp,
  LayoutGrid,
  List,
  ListFilter,
  Package,
  Plus,
  SearchX,
  Trash2,
  X
} from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { RadioGroup } from 'radix-ui'
import { toast } from 'sonner'
import { ProductDrawer } from '@/components/products/ProductDrawer'
import { ProductEditor } from '@/components/products/ProductEditor'
import {
  ProductMenu,
  ProductPhoto,
  ProductStatusBadge,
  ProductStock,
  type ProductActions
} from '@/components/products/ProductMedia'
import { EmptyState, Filter, PageHeader, SearchField } from '@/components/shared'
import { Button } from '@/components/ui/button'
import { Menu, MenuItem, Modal, RowMenu, Tip } from '@/components/ui/overlays'
import { includesQuery } from '@/lib/demo'
import { formatNumber, useLocale } from '@/lib/localization'
import { useStoredState } from '@/lib/preferences'
import {
  availability,
  demoProducts,
  formatPrice,
  productCategories,
  productSearchText,
  productStatuses,
  productText,
  type Product,
  type ProductCategory,
  type ProductStatus
} from '@/lib/products'
import '@/assets/products.css'

const storageKey = 'aseman-studio.catalog.v1'
const sortable = ['name', 'sku', 'category', 'price', 'stock', 'status'] as const
type SortField = (typeof sortable)[number]
type Sort = 'recent' | `${SortField}-${'asc' | 'desc'}`
type CatalogFilter = 'all' | ProductStatus | ReturnType<typeof availability>

const labelKey = (field: SortField): string => (field === 'status' ? 'status' : `catalog.${field}`)

function readCatalog(): Product[] {
  try {
    const saved = localStorage.getItem(storageKey)
    const data: unknown = saved ? JSON.parse(saved) : null
    return Array.isArray(data) ? data : demoProducts
  } catch {
    return demoProducts
  }
}

function focusOrigin(product?: Product): HTMLElement | null {
  const active = document.activeElement
  if (active instanceof HTMLElement && active !== document.body && !active.closest('[role="menu"]'))
    return active
  return document.getElementById(product ? `catalog-record-${product.id}` : 'catalog-add')
}

function restore(origin: HTMLElement | null): void {
  const target = origin?.isConnected ? origin : document.getElementById('catalog-add')
  target?.focus({ preventScroll: true })
}

function stopAction(event: MouseEvent): void {
  event.stopPropagation()
}

export function Products(): React.JSX.Element {
  const { t, language } = useLocale()
  const [collection, setCollection] = useState(readCatalog)
  const [view, setView] = useStoredState<'grid' | 'list'>('aseman-studio.product-view', 'grid')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ProductCategory | 'all'>('all')
  const [filter, setFilter] = useState<CatalogFilter>('all')
  const [sort, setSort] = useState<Sort>('recent')
  const [selected, setSelected] = useState<string[]>([])
  const [detail, setDetail] = useState<{ id: string; origin: HTMLElement | null } | null>(null)
  const [editor, setEditor] = useState<{ product?: Product; origin: HTMLElement | null } | null>(
    null
  )
  const [deletion, setDeletion] = useState<{ ids: string[]; origin: HTMLElement | null } | null>(
    null
  )
  const drawerHost = document.getElementById('product-drawer-host')
  const shownProduct = collection.find((product) => product.id === detail?.id)
  const sortOptions: { value: Sort; label: string }[] = [
    { value: 'recent', label: t('catalog.recent') },
    ...sortable.flatMap((field) =>
      (['asc', 'desc'] as const).map((direction) => ({
        value: `${field}-${direction}` as const,
        label: t(direction === 'asc' ? 'catalog.ascending' : 'catalog.descending', {
          field: t(labelKey(field))
        })
      }))
    )
  ]
  const filterOptions: { value: CatalogFilter; label: string }[] = [
    { value: 'all', label: 'catalog.allStatuses' },
    ...productStatuses.map((status) => ({ value: status, label: `catalog.statuses.${status}` })),
    ...(['inStock', 'lowStock', 'outOfStock'] as const).map((status) => ({
      value: status,
      label: `catalog.${status}`
    }))
  ]
  const collator = new Intl.Collator(language, { sensitivity: 'base', numeric: true })
  const rows = collection
    .filter(
      (product) =>
        (category === 'all' || category === product.category) &&
        (filter === 'all' || filter === product.status || filter === availability(product.stock)) &&
        includesQuery(
          query,
          productSearchText(product.name),
          product.sku,
          product.descriptor ? productSearchText(product.descriptor) : '',
          t(`catalog.categories.${product.category}`, { lng: 'en' }),
          t(`catalog.categories.${product.category}`, { lng: 'fa' })
        )
    )
    .sort((a, b) => {
      if (sort === 'recent') return b.addedAt - a.addedAt
      const [field, direction] = sort.split('-') as [SortField, 'asc' | 'desc']
      const comparable = (product: Product): string | number => {
        if (field === 'name') return productText(product.name, language)
        if (field === 'category') return t(`catalog.categories.${product.category}`)
        if (field === 'status') return t(`catalog.statuses.${product.status}`)
        return product[field]
      }
      const first = comparable(a)
      const second = comparable(b)
      const order =
        typeof first === 'number' && typeof second === 'number'
          ? first - second
          : collator.compare(String(first), String(second))
      return direction === 'asc' ? order : -order
    })
  const allVisible = rows.length > 0 && rows.every((product) => selected.includes(product.id))
  const someVisible = rows.some((product) => selected.includes(product.id))

  useEffect(() => {
    if (!detail) return
    function dismiss(event: KeyboardEvent): void {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector('[data-state="open"].menu, [data-state="open"][role="dialog"]')
      )
        return
      event.preventDefault()
      setDetail(null)
      restore(detail?.origin ?? null)
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [detail])

  function write(next: Product[]): void {
    setCollection(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      toast.warning(t('catalog.storageLimit'))
    }
  }

  function toggleSelection(id: string): void {
    setSelected((previous) =>
      previous.includes(id) ? previous.filter((entry) => entry !== id) : [...previous, id]
    )
  }

  function toggleVisible(): void {
    const visible = new Set(rows.map((product) => product.id))
    setSelected((previous) =>
      allVisible
        ? previous.filter((id) => !visible.has(id))
        : [...new Set([...previous, ...visible])]
    )
  }

  function openProduct(product: Product): void {
    setDetail({ id: product.id, origin: document.getElementById(`catalog-record-${product.id}`) })
  }

  function duplicate(product: Product): void {
    let sku = `${product.sku.slice(0, 40)}-COPY`
    let suffix = 2
    while (collection.some((entry) => entry.sku.toUpperCase() === sku.toUpperCase()))
      sku = `${product.sku.slice(0, 38)}-COPY${suffix++}`
    const copyName = (locale: 'en' | 'fa'): string =>
      t('catalog.copyName', { name: productText(product.name, locale), lng: locale })
    write([
      {
        ...product,
        id: crypto.randomUUID(),
        name: { en: copyName('en'), fa: copyName('fa') },
        sku,
        status: 'draft',
        addedAt: Math.max(...collection.map((entry) => entry.addedAt)) + 1
      },
      ...collection
    ])
    toast.success(t('catalog.duplicated'))
  }

  function actions(product: Product, includeOpen = true): ProductActions {
    return {
      open: includeOpen ? () => openProduct(product) : undefined,
      edit: () => setEditor({ product, origin: focusOrigin(product) }),
      duplicate: () => duplicate(product),
      delete: () => setDeletion({ ids: [product.id], origin: focusOrigin(product) })
    }
  }

  function rowActions(product: Product): { label: string; select: () => void }[] {
    const item = actions(product)
    return [
      { label: t('catalog.open'), select: () => openProduct(product) },
      { label: t('catalog.edit'), select: item.edit },
      { label: t('catalog.duplicate'), select: item.duplicate },
      { label: t('catalog.delete'), select: item.delete }
    ]
  }

  function confirmDelete(): void {
    if (!deletion) return
    const ids = new Set(deletion.ids)
    write(collection.filter((product) => !ids.has(product.id)))
    setSelected((previous) => previous.filter((id) => !ids.has(id)))
    if (detail && ids.has(detail.id)) setDetail(null)
    setDeletion(null)
    toast.success(t('catalog.deleted', { count: ids.size }))
  }

  function setBulkStatus(status: ProductStatus): void {
    write(
      collection.map((product) =>
        selected.includes(product.id) ? { ...product, status } : product
      )
    )
    toast.success(t('catalog.statusUpdated'))
  }

  function reset(): void {
    setQuery('')
    setCategory('all')
    setFilter('all')
  }

  function addProduct(): void {
    setEditor({ origin: focusOrigin() })
  }

  function checkbox(product: Product): React.JSX.Element {
    return (
      <input
        type="checkbox"
        className="catalog-checkbox"
        aria-label={t('catalog.select', { name: productText(product.name, language) })}
        checked={selected.includes(product.id)}
        onClick={stopAction}
        onChange={() => toggleSelection(product.id)}
      />
    )
  }

  function sortHeading(field: SortField): React.JSX.Element {
    const sorted =
      sort === `${field}-asc` ? 'ascending' : sort === `${field}-desc` ? 'descending' : undefined
    return (
      <th scope="col" key={field} className={`catalog-col-${field}`} aria-sort={sorted}>
        <button
          type="button"
          className="table-sort"
          onClick={() => setSort(sorted === 'ascending' ? `${field}-desc` : `${field}-asc`)}
        >
          {t(labelKey(field))}
          {sorted === 'ascending' ? (
            <ArrowUp size={12} />
          ) : sorted === 'descending' ? (
            <ArrowDown size={12} />
          ) : null}
        </button>
      </th>
    )
  }

  const deletionName = collection.find((product) => product.id === deletion?.ids[0])?.name
  const singleDeletion = deletion?.ids.length === 1
  const deletionOrigin = deletion?.origin ?? null

  return (
    <div className="page catalog-page">
      <PageHeader
        title={t('products')}
        description={t('catalog.count', { count: collection.length })}
      >
        <Button id="catalog-add" onClick={addProduct}>
          <Plus size={16} />
          {t('catalog.add')}
        </Button>
      </PageHeader>

      <div className="catalog-controls">
        <div className="catalog-toolbar">
          <SearchField value={query} onChange={setQuery} label={t('catalog.search')} />
          <div className="catalog-filter-controls">
            <Filter
              value={filter}
              onChange={setFilter}
              options={filterOptions}
              icon={ListFilter}
              label={t('catalog.statusFilter')}
            />
            <Filter
              value={sort}
              onChange={setSort}
              options={sortOptions}
              icon={ArrowDownWideNarrow}
              label={t('catalog.sort')}
            />
          </div>
          <RadioGroup.Root
            className="catalog-view-switch"
            aria-label={t('catalog.view')}
            value={view}
            onValueChange={(value) => setView(value as 'grid' | 'list')}
            orientation="horizontal"
          >
            <Tip label={t('catalog.grid')}>
              <RadioGroup.Item value="grid" aria-label={t('catalog.grid')}>
                <LayoutGrid size={16} />
              </RadioGroup.Item>
            </Tip>
            <Tip label={t('catalog.list')}>
              <RadioGroup.Item value="list" aria-label={t('catalog.list')}>
                <List size={17} />
              </RadioGroup.Item>
            </Tip>
          </RadioGroup.Root>
        </div>
        <div className="catalog-categories">
          <RadioGroup.Root
            aria-label={t('catalog.category')}
            value={category}
            onValueChange={(value) => setCategory(value as typeof category)}
            className="catalog-category-tabs"
            orientation="horizontal"
          >
            <RadioGroup.Item value="all">{t('catalog.all')}</RadioGroup.Item>
            {productCategories.map((entry) => (
              <RadioGroup.Item value={entry} key={entry}>
                {t(`catalog.categories.${entry}`)}
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
          {rows.length !== collection.length && (
            <span className="catalog-result-count" aria-live="polite">
              {t('catalog.shown', { count: rows.length, total: collection.length })}
            </span>
          )}
        </div>
      </div>

      {!!selected.length && (
        <div
          className="catalog-bulk"
          aria-label={t('catalog.selected', { count: selected.length })}
        >
          <strong>{t('catalog.selected', { count: selected.length })}</strong>
          <Menu
            trigger={
              <Button variant="ghost" size="sm">
                {t('catalog.setStatus')}
              </Button>
            }
          >
            {productStatuses.map((status) => (
              <MenuItem key={status} onSelect={() => setBulkStatus(status)}>
                {t(`catalog.statuses.${status}`)}
              </MenuItem>
            ))}
          </Menu>
          <Button
            variant="ghost"
            size="sm"
            className="catalog-danger-item"
            onClick={() => setDeletion({ ids: selected, origin: focusOrigin() })}
          >
            <Trash2 size={14} />
            {t('catalog.delete')}
          </Button>
          <Tip label={t('catalog.clearSelection')}>
            <Button
              variant="ghost"
              size="icon"
              className="catalog-clear-selection"
              onClick={() => setSelected([])}
              aria-label={t('catalog.clearSelection')}
            >
              <X size={15} />
            </Button>
          </Tip>
        </div>
      )}

      {!rows.length ? (
        <section className="surface catalog-empty">
          <EmptyState
            icon={collection.length ? SearchX : Package}
            title={t(collection.length ? 'catalog.noResults' : 'catalog.empty')}
            description={t(
              collection.length ? 'catalog.noResultsDescription' : 'catalog.emptyDescription'
            )}
          >
            <Button variant="outline" size="sm" onClick={collection.length ? reset : addProduct}>
              {t(collection.length ? 'clearFilters' : 'catalog.add')}
            </Button>
          </EmptyState>
        </section>
      ) : view === 'grid' ? (
        <section className="catalog-grid catalog-collection" aria-label={t('catalog.collection')}>
          {rows.map((product, index) => {
            const name = productText(product.name, language)
            return (
              <RowMenu key={product.id} actions={rowActions(product)}>
                <article
                  className="surface catalog-card"
                  data-selected={selected.includes(product.id)}
                  data-open={detail?.id === product.id}
                >
                  <button
                    type="button"
                    id={`catalog-record-${product.id}`}
                    className="catalog-card-main"
                    aria-label={`${t('catalog.open')} · ${name}`}
                    aria-expanded={detail?.id === product.id}
                    onClick={() => openProduct(product)}
                  >
                    <div className="catalog-card-image">
                      <ProductPhoto src={product.images[0]} eager={index < 5} />
                    </div>
                    <div className="catalog-card-copy">
                      <div>
                        <h2>
                          <bdi>{name}</bdi>
                        </h2>
                        <p>
                          <bdi>
                            {product.descriptor
                              ? productText(product.descriptor, language)
                              : t(`catalog.categories.${product.category}`)}
                          </bdi>
                        </p>
                      </div>
                      <div className="catalog-card-meta">
                        <bdi className="catalog-price">{formatPrice(product.price, language)}</bdi>
                        <ProductStock stock={product.stock} />
                      </div>
                    </div>
                  </button>
                  {product.status !== 'active' && (
                    <div className="catalog-card-badge">
                      <ProductStatusBadge status={product.status} />
                    </div>
                  )}
                  <div className="catalog-card-select">{checkbox(product)}</div>
                  <ProductMenu
                    product={product}
                    actions={actions(product)}
                    className="catalog-card-menu"
                  />
                </article>
              </RowMenu>
            )
          })}
        </section>
      ) : (
        <section
          className="surface catalog-table-surface catalog-collection"
          aria-label={t('catalog.collection')}
        >
          <table className="records catalog-table">
            <thead>
              <tr>
                <th scope="col" className="catalog-check-col">
                  <input
                    type="checkbox"
                    className="catalog-checkbox"
                    aria-label={t('catalog.selectAll')}
                    checked={allVisible}
                    ref={(input) => {
                      if (input) input.indeterminate = someVisible && !allVisible
                    }}
                    onChange={toggleVisible}
                  />
                </th>
                {sortable.map(sortHeading)}
                <th scope="col" className="catalog-col-actions">
                  <span className="sr-only">{t('catalog.open')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((product) => {
                const name = productText(product.name, language)
                return (
                  <RowMenu key={product.id} actions={rowActions(product)}>
                    <tr
                      data-selected={selected.includes(product.id)}
                      data-open={detail?.id === product.id}
                      onClick={(event) => {
                        if (
                          !(event.target instanceof Element) ||
                          !event.target.closest('button, input, [role="menuitem"]')
                        )
                          openProduct(product)
                      }}
                    >
                      <td className="catalog-check-col">{checkbox(product)}</td>
                      <td className="catalog-col-name">
                        <button
                          type="button"
                          className="catalog-row-product"
                          id={`catalog-record-${product.id}`}
                          onClick={() => openProduct(product)}
                          aria-expanded={detail?.id === product.id}
                        >
                          <ProductPhoto src={product.images[0]} thumbnail />
                          <span>
                            <bdi>{name}</bdi>
                          </span>
                        </button>
                      </td>
                      <td className="catalog-col-sku">
                        <bdi dir="ltr" className="catalog-sku mono" title={product.sku}>
                          {product.sku}
                        </bdi>
                      </td>
                      <td className="catalog-col-category">
                        {t(`catalog.categories.${product.category}`)}
                      </td>
                      <td className="catalog-col-price">
                        <bdi className="catalog-price">{formatPrice(product.price, language)}</bdi>
                      </td>
                      <td className="catalog-col-stock">
                        <span
                          className="catalog-stock-cell"
                          data-stock={availability(product.stock)}
                          title={t(`catalog.${availability(product.stock)}`)}
                        >
                          <i aria-hidden="true" />
                          <bdi>{formatNumber(product.stock, language)}</bdi>
                          <span className="sr-only">{` ${t(`catalog.${availability(product.stock)}`)}`}</span>
                        </span>
                      </td>
                      <td className="catalog-col-status">
                        <ProductStatusBadge status={product.status} />
                      </td>
                      <td className="catalog-col-actions">
                        <ProductMenu product={product} actions={actions(product)} />
                      </td>
                    </tr>
                  </RowMenu>
                )
              })}
            </tbody>
          </table>
        </section>
      )}

      {drawerHost &&
        createPortal(
          <AnimatePresence>
            {shownProduct && (
              <ProductDrawer
                key="product-drawer"
                product={shownProduct}
                close={() => {
                  setDetail(null)
                  restore(detail?.origin ?? null)
                }}
                actions={actions(shownProduct, false)}
              />
            )}
          </AnimatePresence>,
          drawerHost
        )}
      {editor && (
        <ProductEditor
          product={editor.product}
          collection={collection}
          close={() => setEditor(null)}
          restoreFocus={() => restore(editor.origin)}
          save={(product) => {
            write(
              editor.product
                ? collection.map((entry) => (entry.id === product.id ? product : entry))
                : [product, ...collection]
            )
            setEditor(null)
            if (!editor.product) reset()
            toast.success(t(editor.product ? 'catalog.updated' : 'catalog.added'))
          }}
        />
      )}
      {deletion && (
        <Modal
          open
          onOpenChange={(open) => {
            if (!open) setDeletion(null)
          }}
          title={t(singleDeletion ? 'catalog.deleteProduct' : 'catalog.deleteProducts')}
          description={t(
            singleDeletion ? 'catalog.deleteOneDescription' : 'catalog.deleteManyDescription',
            {
              name: deletionName ? productText(deletionName, language) : '',
              count: deletion.ids.length
            }
          )}
          className="catalog-delete-dialog"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            restore(deletionOrigin)
          }}
        >
          <div className="dialog-actions">
            <Button variant="outline" onClick={() => setDeletion(null)}>
              {t('catalog.cancel')}
            </Button>
            <Button className="catalog-delete-button" onClick={confirmDelete}>
              <Trash2 size={15} />
              {t('catalog.delete')}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
