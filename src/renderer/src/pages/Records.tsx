import { useState } from 'react'
import {
  ArrowDown,
  ArrowDownUp,
  ArrowUpRight,
  AudioLines,
  CircleHelp,
  Filter as FilterIcon,
  Headphones,
  ListFilter,
  SearchX
} from 'lucide-react'
import { Tabs } from 'radix-ui'
import { toast } from 'sonner'
import {
  Avatar,
  DirectionIcon,
  EmptyState,
  Filter,
  PageHeader,
  SearchField,
  Status
} from '@/components/shared'
import { Button } from '@/components/ui/button'
import { RowMenu } from '@/components/ui/overlays'
import {
  calls,
  customers,
  displayCall,
  displayCustomer,
  includesQuery,
  type Call,
  type Customer
} from '@/lib/demo'
import { formatDemoDay, formatDemoTime, formatDuration, useLocale } from '@/lib/localization'

const directions = [
  { value: 'all', label: 'allDirections' },
  { value: 'Incoming', label: 'incoming' },
  { value: 'Outgoing', label: 'outgoing' }
] as const
const callStatuses = [
  { value: 'all', label: 'allStatuses' },
  { value: 'Completed', label: 'completed' },
  { value: 'Missed', label: 'missed' },
  { value: 'Voicemail', label: 'voicemail' }
] as const
const customerStatuses = [
  { value: 'all', label: 'allStatuses' },
  { value: 'Active', label: 'active' },
  { value: 'In onboarding', label: 'inOnboarding' },
  { value: 'At risk', label: 'atRisk' },
  { value: 'Prospect', label: 'prospect' }
] as const
const customerSort = [
  { value: 'recent', label: 'lastContacted' },
  { value: 'name-up', label: 'nameAscending' },
  { value: 'name-down', label: 'nameDescending' },
  { value: 'company', label: 'companyAscending' }
] as const

function Count({
  count,
  kind
}: {
  count: number
  kind: 'recordCall' | 'recordContact' | 'recordConversation'
}): React.JSX.Element {
  const { t } = useLocale()
  return (
    <div className="records-footer">
      <span>{t(kind, { count })}</span>
      <span>{t('sampleWorkspace')}</span>
    </div>
  )
}

async function copy(value: string, success: string, error: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(success)
  } catch {
    toast.error(error)
  }
}

export function CallRecords({
  conversations = false,
  selected,
  open
}: {
  conversations?: boolean
  selected?: string
  open: (call: Call) => void
}): React.JSX.Element {
  const { t, language } = useLocale()
  const [query, setQuery] = useState('')
  const [direction, setDirection] = useState<(typeof directions)[number]['value']>('all')
  const [status, setStatus] = useState<(typeof callStatuses)[number]['value']>('all')
  const [channel, setChannel] = useState('all')
  const [oldest, setOldest] = useState(false)
  const rows = calls
    .map((call) => ({ call, display: displayCall(call, language) }))
    .filter(
      ({ call, display }) =>
        (conversations
          ? channel === 'all' || call.channel === channel
          : call.channel === 'Phone') &&
        (direction === 'all' || call.direction === direction) &&
        (status === 'all' || call.status === status) &&
        includesQuery(
          query,
          call.customer.name,
          call.customer.company,
          call.subject,
          call.id,
          display.customer.name,
          display.customer.company,
          display.subject
        )
    )
  if (oldest) rows.reverse()

  function reset(): void {
    setQuery('')
    setDirection('all')
    setStatus('all')
    setChannel('all')
  }

  return (
    <div className="page records-page">
      <PageHeader
        title={t(conversations ? 'conversations' : 'calls')}
        description={t(conversations ? 'conversationsDescription' : 'callsDescription')}
      />
      <section
        className="surface records-surface"
        aria-label={t(conversations ? 'conversationHistory' : 'callHistory')}
      >
        {conversations && (
          <Tabs.Root value={channel} onValueChange={setChannel}>
            <Tabs.List className="record-tabs" aria-label={t('conversationChannel')}>
              <Tabs.Trigger value="all">{t('allConversations')}</Tabs.Trigger>
              <Tabs.Trigger value="Phone">{t('calls')}</Tabs.Trigger>
              <Tabs.Trigger value="Email">{t('email')}</Tabs.Trigger>
            </Tabs.List>
          </Tabs.Root>
        )}
        <div className="record-toolbar">
          <SearchField
            value={query}
            onChange={setQuery}
            label={t(conversations ? 'searchConversations' : 'searchCalls')}
          />
          <Filter
            value={direction}
            options={directions}
            onChange={setDirection}
            icon={ListFilter}
            label={t('directionFilter')}
          />
          <Filter
            value={status}
            options={callStatuses}
            onChange={setStatus}
            label={t('callStatusFilter')}
          />
        </div>
        {rows.length ? (
          <table className="records calls-table">
            <thead>
              <tr>
                <th scope="col">{t('contact')}</th>
                <th scope="col" className="record-subject">
                  {t('subject')}
                </th>
                <th scope="col" aria-sort={oldest ? 'ascending' : 'descending'}>
                  <button className="table-sort" onClick={() => setOldest(!oldest)}>
                    {t('date')} <ArrowDown size={12} className={oldest ? 'flipped' : ''} />
                  </button>
                </th>
                <th scope="col" className="record-duration">
                  {t('duration')}
                </th>
                <th scope="col">{t('status')}</th>
                <th scope="col" className="record-media">
                  <span className="sr-only">{t('recordingAndAnalysis')}</span>
                </th>
                <th scope="col" className="record-open">
                  <span className="sr-only">{t('open')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ call, display }) => (
                <RowMenu
                  key={call.id}
                  actions={[
                    { label: t('openDetails'), select: () => open(call) },
                    {
                      label: t('copyCustomerEmail'),
                      select: () =>
                        void copy(call.customer.email, t('emailCopied'), t('emailCopyFailed'))
                    },
                    {
                      label: t('copyConversationId'),
                      select: () =>
                        void copy(
                          call.id.toUpperCase(),
                          t('copied', { label: t('conversationId') }),
                          t('copyFailed', {
                            label: t('conversationId').toLocaleLowerCase(language)
                          })
                        )
                    }
                  ]}
                >
                  <tr data-selected={selected === call.id} onClick={() => open(call)}>
                    <td>
                      <button
                        className="table-person"
                        onClick={(event) => {
                          event.stopPropagation()
                          open(call)
                        }}
                      >
                        <Avatar name={display.customer.name} tone={call.customer.tone} />
                        <span>
                          <strong>{display.customer.name}</strong>
                          <small>{display.customer.company}</small>
                        </span>
                      </button>
                    </td>
                    <td className="record-subject">
                      <span className="table-subject">
                        <DirectionIcon call={call} />
                        {display.subject}
                      </span>
                    </td>
                    <td className="record-date">
                      <strong>{formatDemoDay(call.day, language)}</strong>
                      <small>{formatDemoTime(call.time, language)}</small>
                    </td>
                    <td className="record-duration mono">
                      {call.duration ? (
                        <bdi dir="ltr">{formatDuration(call.duration, language)}</bdi>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <Status>{call.status}</Status>
                    </td>
                    <td className="record-media">
                      <div>
                        {call.recording && (
                          <Headphones size={15} aria-label={t('recordingAvailable')} />
                        )}
                        {call.analysis && (
                          <AudioLines
                            size={16}
                            className="media-ai"
                            aria-label={t('sampleAnalysisAvailable')}
                          />
                        )}
                        {!call.recording && !call.analysis && (
                          <span aria-label={t('noRecordingOrAnalysis')}>—</span>
                        )}
                      </div>
                    </td>
                    <td className="record-open">
                      <ArrowUpRight className="mirror-rtl" size={14} />
                    </td>
                  </tr>
                </RowMenu>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={SearchX}
            title={t('noConversations')}
            description={t('noConversationsDescription')}
          >
            <Button variant="outline" size="sm" onClick={reset}>
              {t('clearFilters')}
            </Button>
          </EmptyState>
        )}
        <Count count={rows.length} kind={conversations ? 'recordConversation' : 'recordCall'} />
      </section>
    </div>
  )
}

export function Customers({
  selected,
  open,
  onGuide
}: {
  selected?: string
  open: (customer: Customer) => void
  onGuide: () => void
}): React.JSX.Element {
  const { t, language } = useLocale()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<(typeof customerStatuses)[number]['value']>('all')
  const [sort, setSort] = useState<(typeof customerSort)[number]['value']>('recent')
  const rows = customers
    .map((customer) => ({ customer, display: displayCustomer(customer, language) }))
    .filter(
      ({ customer, display }) =>
        (status === 'all' || status === customer.status) &&
        includesQuery(
          query,
          customer.name,
          customer.company,
          customer.email,
          display.name,
          display.company
        )
    )
  const collator = new Intl.Collator(language)
  if (sort === 'name-up') rows.sort((a, b) => collator.compare(a.display.name, b.display.name))
  if (sort === 'name-down') rows.sort((a, b) => collator.compare(b.display.name, a.display.name))
  if (sort === 'company')
    rows.sort((a, b) => collator.compare(a.display.company, b.display.company))

  return (
    <div className="page records-page">
      <PageHeader title={t('customers')} description={t('customersDescription')}>
        <Button variant="outline" size="sm" onClick={onGuide}>
          <CircleHelp size={15} /> {t('aboutWorkspace')}
        </Button>
      </PageHeader>
      <section className="surface records-surface" aria-label={t('customerDirectory')}>
        <div className="record-toolbar">
          <SearchField value={query} onChange={setQuery} label={t('searchCustomers')} />
          <Filter
            value={status}
            options={customerStatuses}
            onChange={setStatus}
            icon={FilterIcon}
            label={t('customerStatusFilter')}
          />
          <Filter
            value={sort}
            options={customerSort}
            onChange={setSort}
            icon={ArrowDownUp}
            label={t('sortCustomers')}
          />
        </div>
        {rows.length ? (
          <table className="records customers-table">
            <thead>
              <tr>
                <th
                  scope="col"
                  aria-sort={
                    sort === 'name-up' ? 'ascending' : sort === 'name-down' ? 'descending' : 'none'
                  }
                >
                  {t('contact')}
                </th>
                <th scope="col" className="record-company">
                  {t('company')}
                </th>
                <th scope="col" className="record-email">
                  {t('email')}
                </th>
                <th scope="col">{t('status')}</th>
                <th scope="col">{t('lastContact')}</th>
                <th scope="col" className="record-open">
                  <span className="sr-only">{t('open')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ customer, display }) => (
                <RowMenu
                  key={customer.id}
                  actions={[
                    { label: t('openContact'), select: () => open(customer) },
                    {
                      label: t('copyEmail'),
                      select: () =>
                        void copy(customer.email, t('emailCopied'), t('emailCopyFailed'))
                    }
                  ]}
                >
                  <tr data-selected={selected === customer.id} onClick={() => open(customer)}>
                    <td>
                      <button
                        className="table-person"
                        onClick={(event) => {
                          event.stopPropagation()
                          open(customer)
                        }}
                      >
                        <Avatar name={display.name} tone={customer.tone} />
                        <span>
                          <strong>{display.name}</strong>
                          <small>{display.role}</small>
                        </span>
                      </button>
                    </td>
                    <td className="record-company">{display.company}</td>
                    <td className="record-email">
                      <bdi dir="ltr">{customer.email}</bdi>
                    </td>
                    <td>
                      <Status>{customer.status}</Status>
                    </td>
                    <td className="mono">{formatDemoDay(customer.lastContact, language)}</td>
                    <td className="record-open">
                      <ArrowUpRight className="mirror-rtl" size={14} />
                    </td>
                  </tr>
                </RowMenu>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={SearchX}
            title={t('noCustomers')}
            description={t('noCustomersDescription')}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('')
                setStatus('all')
              }}
            >
              {t('clearFilters')}
            </Button>
          </EmptyState>
        )}
        <Count count={rows.length} kind="recordContact" />
      </section>
    </div>
  )
}
