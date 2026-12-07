import { lazy, Suspense, useEffect, useState } from 'react'
import {
  Activity,
  ArrowRight,
  AudioLines,
  Bell,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  CornerDownLeft,
  Languages,
  LayoutGrid,
  Mail,
  MessageSquareText,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Search,
  Settings2,
  Sun,
  UsersRound
} from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { Direction, Popover, Tooltip } from 'radix-ui'
import { Command, defaultFilter } from 'cmdk'
import { Toaster, toast } from 'sonner'
import { Avatar, BrandMark, EmptyState } from '@/components/shared'
import { Detail, type DetailSelection } from '@/components/Detail'
import { Button } from '@/components/ui/button'
import {
  ChoiceMenu,
  Menu,
  MenuItem,
  MenuLabel,
  Modal,
  PanelPopover,
  Tip
} from '@/components/ui/overlays'
import {
  calls,
  customers,
  displayCall,
  displayCustomer,
  displayTask,
  normalizeSearch,
  tasks,
  type Call,
  type Page
} from '@/lib/demo'
import { changeLanguage, languages, useLocale } from '@/lib/localization'
import { usePreferences, useStoredState } from '@/lib/preferences'

const Overview = lazy(() =>
  import('@/pages/Overview').then((module) => ({ default: module.Overview }))
)
const Calls = lazy(() =>
  import('@/pages/Records').then((module) => ({ default: module.CallRecords }))
)
const Customers = lazy(() =>
  import('@/pages/Records').then((module) => ({ default: module.Customers }))
)
const Intelligence = lazy(() =>
  import('@/pages/Intelligence').then((module) => ({ default: module.Intelligence }))
)
const Settings = lazy(() =>
  import('@/pages/Settings').then((module) => ({ default: module.Settings }))
)
const Products = lazy(() =>
  import('@/pages/Products').then((module) => ({ default: module.Products }))
)

const navigation = [
  { id: 'overview', icon: LayoutGrid },
  { id: 'customers', icon: UsersRound },
  { id: 'conversations', icon: MessageSquareText },
  { id: 'calls', icon: Phone },
  { id: 'intelligence', icon: AudioLines },
  { id: 'analytics', icon: ChartNoAxesCombined },
  { id: 'settings', icon: Settings2 },
  { id: 'products', icon: Package }
] as const

const filterCommands: typeof defaultFilter = (value, search, keywords = []) => {
  const query = normalizeSearch(search)
  const title = normalizeSearch(value)
  const aliases = keywords.map(normalizeSearch)
  if (/\p{Script=Arabic}/u.test(query)) {
    const fields = [title, ...aliases]
    return query.split(/\s+/).every((word) => fields.some((field) => field.includes(word))) ? 1 : 0
  }
  return defaultFilter(title, query, aliases)
}

function PageSkeleton(): React.JSX.Element {
  const { t } = useLocale()
  return (
    <div className="page page-skeleton" role="status" aria-label={t('loading')}>
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-band" />
      <div className="overview-grid">
        <div className="skeleton skeleton-block" />
        <div className="skeleton skeleton-block" />
      </div>
    </div>
  )
}

function App(): React.JSX.Element {
  const { t, language, direction } = useLocale()
  const [prefs, setPrefs, theme] = usePreferences()
  const [page, setPage] = useState<Page>('overview')
  const [selection, setSelection] = useState<DetailSelection | null>(null)
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandQuery, setCommandQuery] = useState('')
  const [guide, setGuide] = useState(false)
  const [completed, setCompleted] = useStoredState<string[]>('aseman-studio.tasks', [])
  const [readNotices, setReadNotices] = useStoredState<string[]>(
    'aseman-studio.read-notifications',
    []
  )
  const [returnFocus, setReturnFocus] = useState<HTMLElement | null>(null)
  const reduced = useReducedMotion()
  const shortcut = window.studio?.platform === 'darwin' ? '⌘' : 'Ctrl'
  const label = t(page)

  function navigate(next: Page): void {
    setPage(next)
    setSelection(null)
    setReturnFocus(null)
  }

  function showDetail(next: DetailSelection): void {
    if (!selection) {
      const active = document.activeElement
      setReturnFocus(
        active instanceof HTMLElement &&
          !active.closest('[role="dialog"], [data-radix-popper-content-wrapper]')
          ? active
          : document.getElementById('workspace-search')
      )
    }
    setSelection(next)
  }

  function closeDetail(): void {
    setSelection(null)
    const target = returnFocus?.isConnected
      ? returnFocus
      : document.getElementById('workspace-search')
    target?.focus({ preventScroll: true })
    setReturnFocus(null)
  }

  function openCall(call: Call, next?: Page): void {
    if (next) setPage(next)
    showDetail({ kind: 'call', call })
  }

  function commandChange(open: boolean): void {
    setCommandOpen(open)
    if (!open) setCommandQuery('')
  }

  const notices = [
    ...(prefs.notifications && !completed.includes('permissions')
      ? [
          {
            id: 'permissions',
            title: t('followUpDue'),
            text: t('formaNotice'),
            call: calls[0],
            icon: Check
          }
        ]
      : []),
    ...(prefs.insightNotifications
      ? [
          {
            id: 'export-alert',
            title: t('riskNotice'),
            text: t('kiteNotice'),
            call: calls[3],
            icon: Activity
          }
        ]
      : [])
  ]
  const unread = notices.filter((notice) => !readNotices.includes(notice.id))

  useEffect(() => {
    function onKey(event: KeyboardEvent): void {
      if (event.defaultPrevented) return
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
        const key = /^(Key[A-Z]|Digit[1-8])$/.test(event.code)
          ? event.code.slice(-1).toLowerCase()
          : event.key.toLowerCase()
        if (key === 'k') {
          event.preventDefault()
          setCommandOpen((open) => !open)
          setCommandQuery('')
        } else if (key === 'j' && !commandOpen && !guide) {
          event.preventDefault()
          setPrefs({ collapsed: !prefs.collapsed })
        } else if (
          /^[1-8]$/.test(key) &&
          !commandOpen &&
          !guide &&
          !document.querySelector('[role="dialog"][data-state="open"]')
        ) {
          event.preventDefault()
          navigate(navigation[Number(key) - 1].id)
        }
      } else if (
        event.key === 'Escape' &&
        selection &&
        !commandOpen &&
        !guide &&
        !document.querySelector('[data-state="open"].menu')
      ) {
        closeDetail()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function navButton(entry: (typeof navigation)[number]): React.JSX.Element {
    const Icon = entry.icon
    return (
      <Tip key={entry.id} label={t(entry.id)} side="right" enabled={prefs.collapsed}>
        <button
          className="nav-item"
          aria-current={page === entry.id ? 'page' : undefined}
          aria-label={t(entry.id)}
          onClick={() => navigate(entry.id)}
        >
          <Icon size={17} />
          <span>{t(entry.id)}</span>
        </button>
      </Tip>
    )
  }

  function renderPage(): React.JSX.Element {
    const toggleTask = (id: string): void => {
      const done = completed.includes(id)
      setCompleted(done ? completed.filter((item) => item !== id) : [...completed, id])
      const task = tasks.find((entry) => entry.id === id)
      toast.success(t(done ? 'taskReopened' : 'taskComplete'), {
        description: task && displayTask(task, language).title
      })
    }
    switch (page) {
      case 'overview':
      case 'analytics':
        return (
          <Overview
            analytics={page === 'analytics'}
            go={navigate}
            openCall={(call) => openCall(call, 'conversations')}
            completed={completed}
            toggleTask={toggleTask}
          />
        )
      case 'calls':
      case 'conversations':
        return (
          <Calls
            conversations={page === 'conversations'}
            selected={selection?.kind === 'call' ? selection.call.id : undefined}
            open={openCall}
          />
        )
      case 'customers':
        return (
          <Customers
            selected={selection?.kind === 'customer' ? selection.customer.id : undefined}
            open={(customer) => showDetail({ kind: 'customer', customer })}
            onGuide={() => setGuide(true)}
          />
        )
      case 'intelligence':
        return <Intelligence open={openCall} />
      case 'products':
        return <Products />
      case 'settings':
        return <Settings prefs={prefs} update={setPrefs} shortcut={shortcut} />
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <Direction.Provider dir={direction}>
        <Tooltip.Provider delayDuration={420} skipDelayDuration={100}>
          <div className="app-shell" data-collapsed={prefs.collapsed}>
            <header className="titlebar">
              <div className="titlebar-brand">
                <BrandMark />
                <span>{t('brand')}</span>
              </div>
              <div className="titlebar-content">
                <div className="titlebar-location">
                  <span>{t('workspace')}</span>
                  <ChevronRight className="mirror-rtl" size={12} />
                  <strong>{label}</strong>
                </div>
                <button
                  id="workspace-search"
                  className="global-search"
                  onClick={() => commandChange(true)}
                  aria-label={t('searchWorkspace')}
                >
                  <Search size={15} />
                  <span>{t('searchAnything')}</span>
                  <kbd>{shortcut} K</kbd>
                </button>
                <div className="titlebar-tools">
                  <ChoiceMenu
                    value={language}
                    options={languages}
                    onChange={changeLanguage}
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t('language')}
                        title={t('language')}
                      >
                        <Languages size={17} />
                      </Button>
                    }
                  />
                  <PanelPopover
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon"
                        className="notification-trigger"
                        aria-label={
                          unread.length
                            ? t('readCount', { count: unread.length })
                            : t('notifications')
                        }
                      >
                        <Bell size={17} />
                        {unread.length > 0 && <i />}
                      </Button>
                    }
                  >
                    <div className="notification-heading">
                      <strong>{t('notifications')}</strong>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!unread.length}
                        onClick={() =>
                          setReadNotices([
                            ...new Set([...readNotices, ...notices.map((notice) => notice.id)])
                          ])
                        }
                      >
                        {t('markAllRead')}
                      </Button>
                    </div>
                    {notices.length ? (
                      notices.map(({ id, title, text, call, icon: Icon }) => (
                        <Popover.Close key={id} asChild>
                          <button
                            className="notification-row"
                            onClick={() => {
                              if (!readNotices.includes(id)) setReadNotices([...readNotices, id])
                              openCall(call, 'conversations')
                            }}
                          >
                            <span className="notification-icon">
                              <Icon size={15} />
                            </span>
                            <span>
                              <strong>{title}</strong>
                              <small>{text}</small>
                            </span>
                            {!readNotices.includes(id) && <i />}
                          </button>
                        </Popover.Close>
                      ))
                    ) : (
                      <EmptyState
                        icon={Bell}
                        title={t('noNotifications')}
                        description={t('upToDate')}
                      />
                    )}
                  </PanelPopover>
                </div>
              </div>
            </header>

            <div className="workbench">
              <aside className="sidebar">
                <Menu
                  align="start"
                  trigger={
                    <button className="workspace-switch" aria-label={t('workspaceSelector')}>
                      <span className="workspace-mark">
                        <BrandMark />
                      </span>
                      <span className="workspace-text">
                        <strong>{t('workspaceBrand')}</strong>
                        <small>{t('demoWorkspace')}</small>
                      </span>
                      <ChevronsUpDown className="switch-chevron" size={14} />
                    </button>
                  }
                >
                  <MenuLabel>{t('workspaces')}</MenuLabel>
                  <MenuItem onSelect={() => navigate('overview')}>
                    <BrandMark className="menu-brand" /> {t('asemanWorkspace')}{' '}
                    <Check className="ms-auto" size={14} />
                  </MenuItem>
                  <MenuItem onSelect={() => navigate('settings')}>
                    <Settings2 size={15} /> {t('workspacePreferences')}
                  </MenuItem>
                  <MenuItem onSelect={() => setGuide(true)}>
                    <CircleHelp size={15} /> {t('aboutWorkspace')}
                  </MenuItem>
                </Menu>
                <div className="sidebar-scroll">
                  <p className="nav-label">{t('workspace')}</p>
                  <nav aria-label={t('workspaceNavigation')}>
                    {navigation.filter(({ id }) => id !== 'settings').map(navButton)}
                  </nav>
                </div>
                <div className="sidebar-bottom">
                  <nav aria-label={t('preferences')}>{navButton(navigation[6])}</nav>
                  <Tip
                    label={t('sidebarShortcut', {
                      action: t(prefs.collapsed ? 'expandSidebar' : 'collapseSidebar'),
                      keys: `${shortcut}+J`
                    })}
                    side="right"
                    enabled={prefs.collapsed}
                  >
                    <button
                      className="nav-item collapse-button"
                      aria-label={t(prefs.collapsed ? 'expandSidebar' : 'collapseSidebar')}
                      onClick={() => setPrefs({ collapsed: !prefs.collapsed })}
                    >
                      {prefs.collapsed ? (
                        <PanelLeftOpen className="mirror-rtl" size={17} />
                      ) : (
                        <PanelLeftClose className="mirror-rtl" size={17} />
                      )}
                      <span>{t('collapseSidebar')}</span>
                    </button>
                  </Tip>
                  <Menu
                    side="top"
                    align="start"
                    trigger={
                      <button className="profile" aria-label={t('profileMenu')}>
                        <Avatar name={t('agent')} tone="blue" />
                        <span className="profile-text">
                          <strong>{t('agent')}</strong>
                          <small>{t('workspaceAdmin')}</small>
                        </span>
                        <ChevronDown className="profile-chevron" size={14} />
                      </button>
                    }
                  >
                    <MenuLabel>{t('agent')}</MenuLabel>
                    <MenuItem onSelect={() => navigate('settings')}>
                      <Settings2 size={15} /> {t('preferences')}
                    </MenuItem>
                    <MenuItem
                      onSelect={() => setPrefs({ appearance: theme === 'dark' ? 'light' : 'dark' })}
                    >
                      {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                      {t(theme === 'dark' ? 'useLight' : 'useDark')}
                    </MenuItem>
                    <MenuItem onSelect={() => setGuide(true)}>
                      <CircleHelp size={15} /> {t('about')}
                    </MenuItem>
                  </Menu>
                </div>
              </aside>

              <div className="main-workbench" data-detail={!!selection}>
                <main className="main-scroll" key={page} tabIndex={-1} aria-label={label}>
                  <Suspense fallback={<PageSkeleton />}>
                    <motion.div
                      initial={reduced ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduced ? 0 : 0.18, ease: [0.2, 0.7, 0.2, 1] }}
                    >
                      {renderPage()}
                    </motion.div>
                  </Suspense>
                </main>
                <AnimatePresence>
                  {selection && (
                    <Detail
                      key="detail"
                      selection={selection}
                      close={closeDetail}
                      change={setSelection}
                    />
                  )}
                </AnimatePresence>
                {page === 'products' && <div id="product-drawer-host" className="contents" />}
              </div>
            </div>
          </div>

          <Modal
            open={commandOpen}
            onOpenChange={commandChange}
            title={t('searchWorkspace')}
            description={t('searchDescription')}
            className="command-dialog"
            hideHeading
            onCloseAutoFocus={(event) => {
              if (selection) event.preventDefault()
              else document.getElementById('workspace-search')?.focus({ preventScroll: true })
            }}
          >
            <Command loop label={t('workspaceSearch')} dir={direction} filter={filterCommands}>
              <div className="command-input">
                <Search size={19} />
                <Command.Input
                  autoFocus
                  value={commandQuery}
                  onValueChange={setCommandQuery}
                  dir="auto"
                  placeholder={t('searchPlaceholder')}
                />
                <kbd>Esc</kbd>
              </div>
              <Command.List className="command-list">
                <Command.Empty>{t('searchEmpty')}</Command.Empty>
                <Command.Group heading={t('goTo')}>
                  {navigation.map(({ id, icon: Icon }, index) => (
                    <Command.Item
                      key={id}
                      value={`${t(id)} ${id}`}
                      onSelect={() => {
                        commandChange(false)
                        navigate(id)
                      }}
                    >
                      <Icon size={16} />
                      <span>{t(id)}</span>
                      <kbd>
                        {shortcut} {index + 1}
                      </kbd>
                    </Command.Item>
                  ))}
                </Command.Group>
                <Command.Group heading={t('customers')}>
                  {(commandQuery.trim() ? customers : customers.slice(0, 3)).map((customer) => {
                    const display = displayCustomer(customer, language)
                    return (
                      <Command.Item
                        key={customer.id}
                        value={`${display.name} ${display.company} ${customer.email}`}
                        keywords={[customer.name, customer.company]}
                        onSelect={() => {
                          commandChange(false)
                          setPage('customers')
                          showDetail({ kind: 'customer', customer })
                        }}
                      >
                        <Avatar name={display.name} tone={customer.tone} size="small" />
                        <span>{display.name}</span>
                        <small>{display.company}</small>
                      </Command.Item>
                    )
                  })}
                </Command.Group>
                {!!commandQuery.trim() && (
                  <Command.Group heading={t('conversations')}>
                    {calls.map((call) => {
                      const display = displayCall(call, language)
                      return (
                        <Command.Item
                          key={call.id}
                          value={`${display.subject} ${display.customer.name} ${display.customer.company} ${call.id}`}
                          keywords={[call.subject, call.customer.name, call.customer.company]}
                          onSelect={() => {
                            commandChange(false)
                            openCall(call, 'conversations')
                          }}
                        >
                          {call.channel === 'Phone' ? <Phone size={15} /> : <Mail size={15} />}
                          <span>{display.subject}</span>
                          <small>{display.customer.company}</small>
                        </Command.Item>
                      )
                    })}
                  </Command.Group>
                )}
              </Command.List>
              <div className="command-footer">
                <span>
                  <kbd>↑</kbd>
                  <kbd>↓</kbd> {t('navigate')}
                </span>
                <span>
                  <kbd>
                    <CornerDownLeft size={12} />
                  </kbd>{' '}
                  {t('open')}
                </span>
              </div>
            </Command>
          </Modal>

          <Modal
            open={guide}
            onOpenChange={setGuide}
            title={t('about')}
            description={t('aboutDescription')}
            className="about-dialog"
          >
            <div className="about-body">
              <span className="workspace-mark">
                <BrandMark />
              </span>
              <p>{t('aboutBody')}</p>
            </div>
            <div className="dialog-actions">
              <Button variant="default" onClick={() => setGuide(false)}>
                {t('backToWorkspace')} <ArrowRight className="mirror-rtl" size={15} />
              </Button>
            </div>
          </Modal>
          <Toaster
            theme={theme}
            dir={direction}
            position={direction === 'rtl' ? 'bottom-left' : 'bottom-right'}
            closeButton
            containerAriaLabel={t('notifications')}
            toastOptions={{ className: 'studio-toast', closeButtonAriaLabel: t('closeToast') }}
          />
        </Tooltip.Provider>
      </Direction.Provider>
    </MotionConfig>
  )
}

export default App
