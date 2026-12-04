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
  formatDuration,
  includesQuery,
  type Call,
  type Customer
} from '@/lib/demo'

const directions = [
  { value: 'all', label: 'All directions' },
  { value: 'Incoming', label: 'Incoming' },
  { value: 'Outgoing', label: 'Outgoing' }
] as const
const callStatuses = [
  { value: 'all', label: 'All statuses' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Missed', label: 'Missed' },
  { value: 'Voicemail', label: 'Voicemail' }
] as const
const customerStatuses = [
  { value: 'all', label: 'All statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'In onboarding', label: 'In onboarding' },
  { value: 'At risk', label: 'At risk' },
  { value: 'Prospect', label: 'Prospect' }
] as const
const customerSort = [
  { value: 'recent', label: 'Last contacted' },
  { value: 'name-up', label: 'Name A–Z' },
  { value: 'name-down', label: 'Name Z–A' },
  { value: 'company', label: 'Company A–Z' }
] as const

function Count({ count, name }: { count: number; name: string }): React.JSX.Element {
  return (
    <div className="records-footer">
      <span>
        {count} {name}
        {count === 1 ? '' : 's'}
      </span>
      <span>Sample workspace</span>
    </div>
  )
}

async function copy(value: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`${label} copied`)
  } catch {
    toast.error(`Couldn’t copy ${label.toLowerCase()}`)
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
  const [query, setQuery] = useState('')
  const [direction, setDirection] = useState<(typeof directions)[number]['value']>('all')
  const [status, setStatus] = useState<(typeof callStatuses)[number]['value']>('all')
  const [channel, setChannel] = useState('all')
  const [oldest, setOldest] = useState(false)
  const rows = calls.filter(
    (call) =>
      (conversations ? channel === 'all' || call.channel === channel : call.channel === 'Phone') &&
      (direction === 'all' || call.direction === direction) &&
      (status === 'all' || call.status === status) &&
      includesQuery(query, call.customer.name, call.customer.company, call.subject, call.id)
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
        title={conversations ? 'Conversations' : 'Calls'}
        description={
          conversations
            ? 'Review customer conversations across calls and email.'
            : 'Review recordings, transcripts, and follow-ups from your call history.'
        }
      />
      <section
        className="surface records-surface"
        aria-label={conversations ? 'Conversation history' : 'Call history'}
      >
        {conversations && (
          <Tabs.Root value={channel} onValueChange={setChannel}>
            <Tabs.List className="record-tabs" aria-label="Conversation channel">
              <Tabs.Trigger value="all">All conversations</Tabs.Trigger>
              <Tabs.Trigger value="Phone">Calls</Tabs.Trigger>
              <Tabs.Trigger value="Email">Email</Tabs.Trigger>
            </Tabs.List>
          </Tabs.Root>
        )}
        <div className="record-toolbar">
          <SearchField
            value={query}
            onChange={setQuery}
            label={conversations ? 'Search conversations' : 'Search calls'}
          />
          <Filter
            value={direction}
            options={directions}
            onChange={setDirection}
            icon={ListFilter}
            label="Direction filter"
          />
          <Filter
            value={status}
            options={callStatuses}
            onChange={setStatus}
            label="Call status filter"
          />
        </div>
        {rows.length ? (
          <table className="records calls-table">
            <thead>
              <tr>
                <th scope="col">Contact</th>
                <th scope="col" className="record-subject">
                  Subject
                </th>
                <th scope="col" aria-sort={oldest ? 'ascending' : 'descending'}>
                  <button className="table-sort" onClick={() => setOldest(!oldest)}>
                    Date <ArrowDown size={12} className={oldest ? 'flipped' : ''} />
                  </button>
                </th>
                <th scope="col" className="record-duration">
                  Duration
                </th>
                <th scope="col">Status</th>
                <th scope="col" className="record-media">
                  <span className="sr-only">Recording and analysis</span>
                </th>
                <th scope="col" className="record-open">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((call) => (
                <RowMenu
                  key={call.id}
                  actions={[
                    { label: 'Open details', select: () => open(call) },
                    {
                      label: 'Copy contact email',
                      select: () => void copy(call.customer.email, 'Email address')
                    },
                    {
                      label: 'Copy conversation ID',
                      select: () => void copy(call.id.toUpperCase(), 'Conversation ID')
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
                        <Avatar name={call.customer.name} tone={call.customer.tone} />
                        <span>
                          <strong>{call.customer.name}</strong>
                          <small>{call.customer.company}</small>
                        </span>
                      </button>
                    </td>
                    <td className="record-subject">
                      <span className="table-subject">
                        <DirectionIcon call={call} />
                        {call.subject}
                      </span>
                    </td>
                    <td className="record-date">
                      <strong>{call.day}</strong>
                      <small>{call.time}</small>
                    </td>
                    <td className="record-duration mono">
                      {call.duration ? formatDuration(call.duration) : '—'}
                    </td>
                    <td>
                      <Status>{call.status}</Status>
                    </td>
                    <td className="record-media">
                      <div>
                        {call.recording && (
                          <Headphones size={15} aria-label="Recording available" />
                        )}
                        {call.analysis && (
                          <AudioLines
                            size={16}
                            className="media-ai"
                            aria-label="Sample analysis available"
                          />
                        )}
                        {!call.recording && !call.analysis && (
                          <span aria-label="No recording or analysis">—</span>
                        )}
                      </div>
                    </td>
                    <td className="record-open">
                      <ArrowUpRight size={14} />
                    </td>
                  </tr>
                </RowMenu>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={SearchX}
            title="No conversations found"
            description="Try another search or clear the current filters."
          >
            <Button variant="outline" size="sm" onClick={reset}>
              Clear filters
            </Button>
          </EmptyState>
        )}
        <Count count={rows.length} name={conversations ? 'conversation' : 'call'} />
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
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<(typeof customerStatuses)[number]['value']>('all')
  const [sort, setSort] = useState<(typeof customerSort)[number]['value']>('recent')
  const rows = customers.filter(
    (customer) =>
      (status === 'all' || status === customer.status) &&
      includesQuery(query, customer.name, customer.company, customer.email)
  )
  if (sort === 'name-up') rows.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'name-down') rows.sort((a, b) => b.name.localeCompare(a.name))
  if (sort === 'company') rows.sort((a, b) => a.company.localeCompare(b.company))

  return (
    <div className="page records-page">
      <PageHeader
        title="Customers"
        description="Find contacts and see where each relationship stands."
      >
        <Button variant="outline" size="sm" onClick={onGuide}>
          <CircleHelp size={15} /> About this workspace
        </Button>
      </PageHeader>
      <section className="surface records-surface" aria-label="Customer directory">
        <div className="record-toolbar">
          <SearchField value={query} onChange={setQuery} label="Search customers" />
          <Filter
            value={status}
            options={customerStatuses}
            onChange={setStatus}
            icon={FilterIcon}
            label="Customer status filter"
          />
          <Filter
            value={sort}
            options={customerSort}
            onChange={setSort}
            icon={ArrowDownUp}
            label="Sort customers"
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
                  Contact
                </th>
                <th scope="col" className="record-company">
                  Company
                </th>
                <th scope="col" className="record-email">
                  Email
                </th>
                <th scope="col">Status</th>
                <th scope="col">Last contact</th>
                <th scope="col" className="record-open">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((customer) => (
                <RowMenu
                  key={customer.id}
                  actions={[
                    { label: 'Open contact', select: () => open(customer) },
                    {
                      label: 'Copy email address',
                      select: () => void copy(customer.email, 'Email address')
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
                        <Avatar name={customer.name} tone={customer.tone} />
                        <span>
                          <strong>{customer.name}</strong>
                          <small>{customer.role}</small>
                        </span>
                      </button>
                    </td>
                    <td className="record-company">{customer.company}</td>
                    <td className="record-email">{customer.email}</td>
                    <td>
                      <Status>{customer.status}</Status>
                    </td>
                    <td className="mono">{customer.lastContact}</td>
                    <td className="record-open">
                      <ArrowUpRight size={14} />
                    </td>
                  </tr>
                </RowMenu>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={SearchX}
            title="No customers found"
            description="Try a different name, company, or status."
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('')
                setStatus('all')
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        )}
        <Count count={rows.length} name="contact" />
      </section>
    </div>
  )
}
