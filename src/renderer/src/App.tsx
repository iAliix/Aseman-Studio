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
  LayoutGrid,
  Mail,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Search,
  Settings2,
  Sun,
  UsersRound
} from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { Popover, Tooltip } from 'radix-ui'
import { Command } from 'cmdk'
import { Toaster, toast } from 'sonner'
import { Avatar, BrandMark, EmptyState } from '@/components/shared'
import { Detail, type DetailSelection } from '@/components/Detail'
import { Button } from '@/components/ui/button'
import { Menu, MenuItem, MenuLabel, Modal, PanelPopover, Tip } from '@/components/ui/overlays'
import { calls, customers, tasks, type Call, type Page } from '@/lib/demo'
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

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'customers', label: 'Customers', icon: UsersRound },
  { id: 'conversations', label: 'Conversations', icon: MessageSquareText },
  { id: 'calls', label: 'Calls', icon: Phone },
  { id: 'intelligence', label: 'AI Intelligence', icon: AudioLines },
  { id: 'analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { id: 'settings', label: 'Settings', icon: Settings2 }
] as const

function PageSkeleton(): React.JSX.Element {
  return (
    <div className="page page-skeleton" role="status" aria-label="Loading view">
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
  const label = navigation.find((entry) => entry.id === page)?.label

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
            title: 'Follow-up due today',
            text: 'Send Forma Labs the pilot permissions matrix.',
            call: calls[0],
            icon: Check
          }
        ]
      : []),
    ...(prefs.insightNotifications
      ? [
          {
            id: 'export-alert',
            title: 'Conversation needs attention',
            text: 'Kiteworks is waiting on a recording export update.',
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
        const key = event.key.toLowerCase()
        if (key === 'k') {
          event.preventDefault()
          setCommandOpen((open) => !open)
          setCommandQuery('')
        } else if (key === 'j' && !commandOpen && !guide) {
          event.preventDefault()
          setPrefs({ collapsed: !prefs.collapsed })
        } else if (/^[1-7]$/.test(key) && !commandOpen && !guide) {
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
      <Tip key={entry.id} label={entry.label} side="right" enabled={prefs.collapsed}>
        <button
          className="nav-item"
          aria-current={page === entry.id ? 'page' : undefined}
          aria-label={entry.label}
          onClick={() => navigate(entry.id)}
        >
          <Icon size={17} />
          <span>{entry.label}</span>
        </button>
      </Tip>
    )
  }

  function renderPage(): React.JSX.Element {
    const toggleTask = (id: string): void => {
      const done = completed.includes(id)
      setCompleted(done ? completed.filter((item) => item !== id) : [...completed, id])
      toast.success(done ? 'Follow-up reopened' : 'Follow-up completed', {
        description: tasks.find((task) => task.id === id)?.title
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
      case 'settings':
        return <Settings prefs={prefs} update={setPrefs} shortcut={shortcut} />
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <Tooltip.Provider delayDuration={420} skipDelayDuration={100}>
        <div className="app-shell" data-collapsed={prefs.collapsed}>
          <header className="titlebar">
            <div className="titlebar-brand">
              <BrandMark />
              <span>Aseman Studio</span>
            </div>
            <div className="titlebar-content">
              <div className="titlebar-location">
                <span>Workspace</span>
                <ChevronRight size={12} />
                <strong>{label}</strong>
              </div>
              <button
                id="workspace-search"
                className="global-search"
                onClick={() => commandChange(true)}
                aria-label="Search workspace"
              >
                <Search size={15} />
                <span>Search anything…</span>
                <kbd>{shortcut} K</kbd>
              </button>
              <div className="titlebar-tools">
                <PanelPopover
                  trigger={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="notification-trigger"
                      aria-label={
                        unread.length ? `Notifications, ${unread.length} unread` : 'Notifications'
                      }
                    >
                      <Bell size={17} />
                      {unread.length > 0 && <i />}
                    </Button>
                  }
                >
                  <div className="notification-heading">
                    <strong>Notifications</strong>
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
                      Mark all read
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
                      title="No notifications"
                      description="Your workspace is up to date."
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
                  <button className="workspace-switch" aria-label="Workspace selector">
                    <span className="workspace-mark">
                      <BrandMark />
                    </span>
                    <span className="workspace-text">
                      <strong>Aseman</strong>
                      <small>Demo workspace</small>
                    </span>
                    <ChevronsUpDown className="switch-chevron" size={14} />
                  </button>
                }
              >
                <MenuLabel>Workspaces</MenuLabel>
                <MenuItem onSelect={() => navigate('overview')}>
                  <BrandMark className="menu-brand" /> Aseman Workspace{' '}
                  <Check className="ml-auto" size={14} />
                </MenuItem>
                <MenuItem onSelect={() => navigate('settings')}>
                  <Settings2 size={15} /> Workspace preferences
                </MenuItem>
                <MenuItem onSelect={() => setGuide(true)}>
                  <CircleHelp size={15} /> About this workspace
                </MenuItem>
              </Menu>
              <div className="sidebar-scroll">
                <p className="nav-label">Workspace</p>
                <nav aria-label="Workspace navigation">
                  {navigation.slice(0, -1).map(navButton)}
                </nav>
              </div>
              <div className="sidebar-bottom">
                <nav aria-label="Preferences">{navButton(navigation[6])}</nav>
                <Tip
                  label={`${prefs.collapsed ? 'Expand' : 'Collapse'} sidebar (${shortcut}+J)`}
                  side="right"
                  enabled={prefs.collapsed}
                >
                  <button
                    className="nav-item collapse-button"
                    aria-label={prefs.collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    onClick={() => setPrefs({ collapsed: !prefs.collapsed })}
                  >
                    {prefs.collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
                    <span>Collapse sidebar</span>
                  </button>
                </Tip>
                <Menu
                  side="top"
                  align="start"
                  trigger={
                    <button className="profile" aria-label="Alex Morgan, profile menu">
                      <Avatar name="Alex Morgan" tone="blue" />
                      <span className="profile-text">
                        <strong>Alex Morgan</strong>
                        <small>Workspace admin</small>
                      </span>
                      <ChevronDown className="profile-chevron" size={14} />
                    </button>
                  }
                >
                  <MenuLabel>Alex Morgan</MenuLabel>
                  <MenuItem onSelect={() => navigate('settings')}>
                    <Settings2 size={15} /> Preferences
                  </MenuItem>
                  <MenuItem
                    onSelect={() => setPrefs({ appearance: theme === 'dark' ? 'light' : 'dark' })}
                  >
                    {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                    {theme === 'dark' ? 'Use light appearance' : 'Use dark appearance'}
                  </MenuItem>
                  <MenuItem onSelect={() => setGuide(true)}>
                    <CircleHelp size={15} /> About Aseman Studio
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
            </div>
          </div>
        </div>

        <Modal
          open={commandOpen}
          onOpenChange={commandChange}
          title="Search workspace"
          description="Search pages, customers, and conversations."
          className="command-dialog"
          hideHeading
          onCloseAutoFocus={(event) => {
            if (selection) event.preventDefault()
            else document.getElementById('workspace-search')?.focus({ preventScroll: true })
          }}
        >
          <Command loop label="Workspace search">
            <div className="command-input">
              <Search size={19} />
              <Command.Input
                autoFocus
                value={commandQuery}
                onValueChange={setCommandQuery}
                placeholder="Search pages, people, and conversations…"
              />
              <kbd>Esc</kbd>
            </div>
            <Command.List className="command-list">
              <Command.Empty>No results. Try a name, company, or subject.</Command.Empty>
              <Command.Group heading="Go to">
                {navigation.map(({ id, label: title, icon: Icon }, index) => (
                  <Command.Item
                    key={id}
                    value={`page ${title}`}
                    onSelect={() => {
                      commandChange(false)
                      navigate(id)
                    }}
                  >
                    <Icon size={16} />
                    <span>{title}</span>
                    <kbd>
                      {shortcut} {index + 1}
                    </kbd>
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group heading="Customers">
                {(commandQuery.trim() ? customers : customers.slice(0, 3)).map((customer) => (
                  <Command.Item
                    key={customer.id}
                    value={`${customer.name} ${customer.company} ${customer.email}`}
                    onSelect={() => {
                      commandChange(false)
                      setPage('customers')
                      showDetail({ kind: 'customer', customer })
                    }}
                  >
                    <Avatar name={customer.name} tone={customer.tone} size="small" />
                    <span>{customer.name}</span>
                    <small>{customer.company}</small>
                  </Command.Item>
                ))}
              </Command.Group>
              {!!commandQuery.trim() && (
                <Command.Group heading="Conversations">
                  {calls.map((call) => (
                    <Command.Item
                      key={call.id}
                      value={`${call.subject} ${call.customer.name} ${call.customer.company} ${call.id}`}
                      onSelect={() => {
                        commandChange(false)
                        openCall(call, 'conversations')
                      }}
                    >
                      {call.channel === 'Phone' ? <Phone size={15} /> : <Mail size={15} />}
                      <span>{call.subject}</span>
                      <small>{call.customer.company}</small>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
            <div className="command-footer">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> Navigate
              </span>
              <span>
                <kbd>
                  <CornerDownLeft size={12} />
                </kbd>{' '}
                Open
              </span>
            </div>
          </Command>
        </Modal>

        <Modal
          open={guide}
          onOpenChange={setGuide}
          title="About Aseman Studio"
          description="Explore a sample CRM and conversation workspace."
          className="about-dialog"
        >
          <div className="about-body">
            <span className="workspace-mark">
              <BrandMark />
            </span>
            <p>
              This workspace uses fictional contacts, call history, and prepared AI examples.
              Recordings use a simulated playback control.
            </p>
          </div>
          <div className="dialog-actions">
            <Button variant="default" onClick={() => setGuide(false)}>
              Back to workspace <ArrowRight size={15} />
            </Button>
          </div>
        </Modal>
        <Toaster
          theme={theme}
          position="bottom-right"
          closeButton
          toastOptions={{ className: 'studio-toast' }}
        />
      </Tooltip.Provider>
    </MotionConfig>
  )
}

export default App
