import { useId, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import {
  Activity,
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  CalendarDays,
  Check,
  Clock3,
  Headphones,
  Phone,
  UsersRound
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { Avatar, DirectionIcon, Filter, PageHeader } from '@/components/shared'
import { Button } from '@/components/ui/button'
import { calls, formatDuration, insights, tasks, type Call, type Page } from '@/lib/demo'

const ranges = [
  { value: 'week', label: 'Last 7 days' },
  { value: 'fortnight', label: 'Last 14 days' },
  { value: 'month', label: 'Last 30 days' }
] as const
type Range = (typeof ranges)[number]['value']

const series = {
  week: {
    days: ['Tue 12', 'Wed 13', 'Thu 14', 'Fri 15', 'Sat 16', 'Sun 17', 'Mon 18'],
    inbound: [76, 110, 97, 147, 103, 134, 181],
    outbound: [45, 59, 49, 74, 62, 86, 118],
    new: [8, 12, 10, 15, 11, 14, 14],
    returning: [13, 17, 15, 22, 18, 19, 24],
    date: 'May 12–18, 2026',
    growth: '12.8%',
    newGrowth: '8.4%',
    avg: '6m 42s',
    missed: '4.3%'
  },
  fortnight: {
    days: ['May 5', 'May 7', 'May 9', 'May 11', 'May 13', 'May 15', 'May 18'],
    inbound: [165, 208, 169, 204, 186, 244, 418],
    outbound: [91, 123, 108, 132, 104, 123, 266],
    new: [12, 20, 15, 19, 21, 25, 39],
    returning: [22, 26, 19, 30, 30, 38, 61],
    date: 'May 5–18, 2026',
    growth: '10.5%',
    newGrowth: '7.1%',
    avg: '6m 34s',
    missed: '4.9%'
  },
  month: {
    days: ['Apr 19', 'Apr 24', 'Apr 29', 'May 4', 'May 9', 'May 14', 'May 18'],
    inbound: [354, 517, 418, 568, 511, 630, 565],
    outbound: [219, 240, 216, 304, 332, 363, 365],
    new: [32, 38, 30, 50, 45, 55, 54],
    returning: [48, 62, 59, 73, 72, 81, 83],
    date: 'April 19–May 18, 2026',
    growth: '14.2%',
    newGrowth: '9.8%',
    avg: '6m 38s',
    missed: '5.1%'
  }
}

const number = new Intl.NumberFormat('en-US')
const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0)
const tick = { fill: 'var(--muted-foreground)', fontSize: 11 }

function ChartTip({
  active,
  label,
  payload
}: {
  active?: boolean
  label?: React.ReactNode
  payload?: readonly { name?: string; value?: unknown; color?: string }[]
}): React.JSX.Element | null {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((point) => (
        <div key={point.name}>
          <span>
            <i style={{ background: point.color }} />
            {point.name}
          </span>
          <b>{String(point.value)}</b>
        </div>
      ))}
    </div>
  )
}

function Legend({ entries }: { entries: [string, string][] }): React.JSX.Element {
  return (
    <div className="chart-legend">
      {entries.map(([label, color]) => (
        <span key={label}>
          <i style={{ background: color }} />
          {label}
        </span>
      ))}
    </div>
  )
}

export function Overview({
  analytics = false,
  go,
  openCall,
  completed,
  toggleTask
}: {
  analytics?: boolean
  go: (page: Page) => void
  openCall: (call: Call) => void
  completed: string[]
  toggleTask: (id: string) => void
}): React.JSX.Element {
  const [range, setRange] = useState<Range>('week')
  const fill = useId()
  const reduced = useReducedMotion()
  const values = series[range]
  const points = values.days.map((day, i) => ({
    day,
    inbound: values.inbound[i],
    outbound: values.outbound[i],
    new: values.new[i],
    returning: values.returning[i]
  }))
  const inbound = sum(values.inbound)
  const outbound = sum(values.outbound)
  const newCustomers = sum(values.new)
  const returning = sum(values.returning)
  const metrics = [
    {
      label: 'Total calls',
      value: number.format(inbound + outbound),
      delta: values.growth,
      icon: Phone,
      tone: 'violet'
    },
    {
      label: 'New customers',
      value: number.format(newCustomers),
      delta: values.newGrowth,
      icon: UsersRound,
      tone: 'teal'
    },
    { label: 'Avg. call duration', value: values.avg, delta: '18s', icon: Clock3, tone: 'blue' },
    {
      label: 'Missed call rate',
      value: values.missed,
      delta: '0.6 pp',
      icon: Headphones,
      tone: 'amber',
      down: true
    }
  ]

  return (
    <div className="page overview-page">
      <PageHeader
        title={analytics ? 'Analytics' : 'Overview'}
        description={
          analytics
            ? 'Explore call volume and customer engagement.'
            : 'Call activity, customer engagement, and what needs your attention.'
        }
      >
        <span className="date-text">{values.date}</span>
        <Filter
          value={range}
          options={ranges}
          onChange={setRange}
          icon={CalendarDays}
          label="Date range"
        />
      </PageHeader>
      <section className="metrics surface" aria-label="Key metrics">
        {metrics.map(({ label, value, delta, icon: Icon, tone, down }) => (
          <div className="metric" key={label}>
            <div className="metric-label">
              <span className={`metric-icon tone-${tone}`}>
                <Icon size={15} />
              </span>
              {label}
            </div>
            <div className="metric-value">{value}</div>
            <div className="metric-comparison">
              <span className="trend">
                {down ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
                {delta}
              </span>
              <span>vs. prior period</span>
            </div>
          </div>
        ))}
      </section>

      <div className="overview-grid charts-grid">
        <section className="surface chart-card">
          <div className="section-heading">
            <div>
              <h2>Call activity</h2>
              <p>Inbound and outbound volume</p>
            </div>
            <Legend
              entries={[
                ['Inbound', 'var(--chart-1)'],
                ['Outbound', 'var(--chart-2)']
              ]}
            />
          </div>
          <div className="area-chart" aria-label="Call volume by date">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart
                data={points}
                margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
                accessibilityLayer
              >
                <defs>
                  <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity=".23" />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity=".012" />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 4" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={tick}
                  tickMargin={12}
                  minTickGap={12}
                  padding={{ left: 3, right: 3 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={tick}
                  tickCount={5}
                  width={34}
                  allowDecimals={false}
                />
                <Tooltip
                  content={<ChartTip />}
                  cursor={{ stroke: 'var(--chart-cursor)', strokeDasharray: '4 4' }}
                />
                <Area
                  type="monotone"
                  dataKey="inbound"
                  name="Inbound"
                  stroke="var(--chart-1)"
                  strokeWidth={2.2}
                  fill={`url(#${fill})`}
                  activeDot={{ r: 4, stroke: 'var(--card)', strokeWidth: 2 }}
                  isAnimationActive={!reduced}
                  animationDuration={220}
                />
                <Area
                  type="monotone"
                  dataKey="outbound"
                  name="Outbound"
                  stroke="var(--chart-2)"
                  strokeWidth={1.7}
                  strokeDasharray="5 4"
                  fill="none"
                  activeDot={{ r: 4, stroke: 'var(--card)', strokeWidth: 2 }}
                  isAnimationActive={!reduced}
                  animationDuration={220}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="surface chart-card customer-chart">
          <div className="section-heading">
            <div>
              <h2>Customer activity</h2>
              <p>New and returning contacts</p>
            </div>
            <Activity className="section-icon" size={17} />
          </div>
          <div className="customer-chart-top">
            <b>{number.format(newCustomers + returning)}</b>
            <span>engaged contacts</span>
          </div>
          <div className="bar-chart" aria-label="Engaged contacts by date">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart
                data={points}
                margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
                accessibilityLayer
                barSize={18}
              >
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 4" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={tick}
                  tickMargin={8}
                  tickFormatter={(day: string) => day.split(' ').at(-1) ?? day}
                />
                <YAxis hide />
                <Tooltip content={<ChartTip />} cursor={{ fill: 'var(--hover)' }} />
                <Bar
                  dataKey="returning"
                  name="Returning"
                  stackId="customers"
                  fill="var(--chart-3)"
                  isAnimationActive={!reduced}
                  animationDuration={220}
                />
                <Bar
                  dataKey="new"
                  name="New"
                  stackId="customers"
                  fill="var(--chart-1)"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={!reduced}
                  animationDuration={220}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Legend
            entries={[
              ['New', 'var(--chart-1)'],
              ['Returning', 'var(--chart-3)']
            ]}
          />
        </section>
      </div>

      {analytics ? (
        <section className="surface analytics-breakdown">
          <div className="section-heading">
            <div>
              <h2>Call distribution</h2>
              <p>Share of total calls by direction</p>
            </div>
          </div>
          <div className="distribution" aria-hidden="true">
            <i style={{ flex: inbound }} />
            <i style={{ flex: outbound }} />
          </div>
          <div className="distribution-labels">
            <span>
              <b>{number.format(inbound)}</b> inbound
            </span>
            <span>
              <b>{number.format(outbound)}</b> outbound
            </span>
          </div>
        </section>
      ) : (
        <>
          <div className="overview-grid lower-grid">
            <section className="surface conversations-card">
              <div className="section-heading">
                <div>
                  <h2>Recent conversations</h2>
                  <p>Latest calls and emails</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-action"
                  onClick={() => go('conversations')}
                >
                  View all <ArrowRight size={14} />
                </Button>
              </div>
              <div className="conversation-list">
                {calls.slice(0, 4).map((call) => (
                  <button className="conversation-row" key={call.id} onClick={() => openCall(call)}>
                    <Avatar name={call.customer.name} tone={call.customer.tone} />
                    <span className="conversation-person">
                      <strong>{call.customer.name}</strong>
                      <small>{call.customer.company}</small>
                    </span>
                    <span className="conversation-subject">{call.subject}</span>
                    <span className="conversation-time">
                      <DirectionIcon call={call} />
                      {call.duration ? formatDuration(call.duration) : 'Email'}
                    </span>
                    <ArrowUpRight className="row-arrow" size={14} />
                  </button>
                ))}
              </div>
            </section>

            <section className="surface insight-card">
              <div className="section-heading">
                <div className="insight-heading">
                  <span className="insight-emblem">
                    <AudioLines size={17} />
                  </span>
                  <div>
                    <h2>Intelligence brief</h2>
                    <p>Sample AI insights</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open AI Intelligence"
                  onClick={() => go('intelligence')}
                >
                  <ArrowUpRight size={17} />
                </Button>
              </div>
              <div className="brief-list">
                {insights.slice(0, 3).map((insight) => (
                  <button
                    key={insight.id}
                    className="brief-row"
                    onClick={() => openCall(calls.find((call) => call.id === insight.callId)!)}
                  >
                    <i
                      className={`brief-dot ${insight.kind === 'Risk' ? 'risk' : insight.kind === 'Summary' ? 'summary' : ''}`}
                    />
                    <span>
                      <strong>{insight.title}</strong>
                      <small>{insight.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <section className="surface follow-up-card">
            <div className="section-heading">
              <div>
                <h2>Follow-ups</h2>
                <p>{tasks.filter((task) => !completed.includes(task.id)).length} open tasks</p>
              </div>
              <ArrowDown size={16} className="section-icon" />
            </div>
            <div className="follow-up-list">
              {tasks.map((task) => (
                <label
                  key={task.id}
                  className={`follow-up-row ${completed.includes(task.id) ? 'done' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={completed.includes(task.id)}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span className="task-check">
                    <Check size={12} />
                  </span>
                  <strong>{task.title}</strong>
                  <span>{task.company}</span>
                  <small>{task.due}</small>
                </label>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
