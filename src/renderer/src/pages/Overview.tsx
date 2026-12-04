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
import {
  calls,
  displayCall,
  displayInsight,
  displayTask,
  insights,
  tasks,
  type Call,
  type Page
} from '@/lib/demo'
import {
  dateFormatter,
  demoDate,
  formatDemoDay,
  formatDuration,
  formatNumber,
  useLocale,
  type Language
} from '@/lib/localization'

const ranges = [
  { value: 'week', label: 'last7' },
  { value: 'fortnight', label: 'last14' },
  { value: 'month', label: 'last30' }
] as const
type Range = (typeof ranges)[number]['value']

const series = {
  week: {
    days: ['May 12', 'May 13', 'May 14', 'May 15', 'May 16', 'May 17', 'May 18'],
    inbound: [76, 110, 97, 147, 103, 134, 181],
    outbound: [45, 59, 49, 74, 62, 86, 118],
    new: [8, 12, 10, 15, 11, 14, 14],
    returning: [13, 17, 15, 22, 18, 19, 24],
    growth: 0.128,
    newGrowth: 0.084,
    avg: 402,
    missed: 0.043
  },
  fortnight: {
    days: ['May 5', 'May 7', 'May 9', 'May 11', 'May 13', 'May 15', 'May 18'],
    inbound: [165, 208, 169, 204, 186, 244, 418],
    outbound: [91, 123, 108, 132, 104, 123, 266],
    new: [12, 20, 15, 19, 21, 25, 39],
    returning: [22, 26, 19, 30, 30, 38, 61],
    growth: 0.105,
    newGrowth: 0.071,
    avg: 394,
    missed: 0.049
  },
  month: {
    days: ['Apr 19', 'Apr 24', 'Apr 29', 'May 4', 'May 9', 'May 14', 'May 18'],
    inbound: [354, 517, 418, 568, 511, 630, 565],
    outbound: [219, 240, 216, 304, 332, 363, 365],
    new: [32, 38, 30, 50, 45, 55, 54],
    returning: [48, 62, 59, 73, 72, 81, 83],
    growth: 0.142,
    newGrowth: 0.098,
    avg: 398,
    missed: 0.051
  }
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0)
const tick = { fill: 'var(--muted-foreground)', fontSize: 11 }

function ChartTip({
  active,
  label,
  payload,
  language
}: {
  language: Language
  active?: boolean
  label?: React.ReactNode
  payload?: readonly { name?: string; value?: unknown; color?: string }[]
}): React.JSX.Element | null {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip" dir={language === 'fa' ? 'rtl' : 'ltr'}>
      <strong>{label}</strong>
      {payload.map((point) => (
        <div key={point.name}>
          <span>
            <i style={{ background: point.color }} />
            {point.name}
          </span>
          <b>{formatNumber(Number(point.value), language)}</b>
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
  const { t, language } = useLocale()
  const number = new Intl.NumberFormat(language)
  const percent = new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 1 })
  const [range, setRange] = useState<Range>('week')
  const fill = useId()
  const reduced = useReducedMotion()
  const values = series[range]
  const points = values.days.map((day, i) => ({
    day: demoDate(day).getTime(),
    inbound: values.inbound[i],
    outbound: values.outbound[i],
    new: values.new[i],
    returning: values.returning[i]
  }))
  const dates = dateFormatter(language, { month: 'long', day: 'numeric', year: 'numeric' })
  const day = dateFormatter(language, { day: 'numeric' })
  const weekday = dateFormatter(language, { weekday: 'short' })
  const monthDay = dateFormatter(language, { month: 'short', day: 'numeric' })
  const tickLabel = (timestamp: number): string =>
    range === 'week'
      ? `${weekday.format(timestamp)} ${day.format(timestamp)}`
      : monthDay.format(timestamp)
  const inbound = sum(values.inbound)
  const outbound = sum(values.outbound)
  const newCustomers = sum(values.new)
  const returning = sum(values.returning)
  const metrics = [
    {
      id: 'totalCalls',
      value: number.format(inbound + outbound),
      delta: percent.format(values.growth),
      icon: Phone,
      tone: 'violet'
    },
    {
      id: 'newCustomers',
      value: number.format(newCustomers),
      delta: percent.format(values.newGrowth),
      icon: UsersRound,
      tone: 'teal'
    },
    {
      id: 'averageDuration',
      value: `${t('shortMinutes', { count: Math.floor(values.avg / 60) })} ${t('shortSeconds', { count: values.avg % 60 })}`,
      delta: t('shortSeconds', { count: 18 }),
      icon: Clock3,
      tone: 'blue'
    },
    {
      id: 'missedRate',
      value: percent.format(values.missed),
      delta: t('percentagePoints', { value: 0.6 }),
      icon: Headphones,
      tone: 'amber',
      down: true
    }
  ]

  return (
    <div className="page overview-page">
      <PageHeader
        title={t(analytics ? 'analytics' : 'overview')}
        description={t(analytics ? 'analyticsDescription' : 'overviewDescription')}
      >
        <span className="date-text">{dates.formatRange(points[0].day, points.at(-1)!.day)}</span>
        <Filter
          value={range}
          options={ranges}
          onChange={setRange}
          icon={CalendarDays}
          label={t('dateRange')}
        />
      </PageHeader>
      <section className="metrics surface" aria-label={t('keyMetrics')}>
        {metrics.map(({ id, value, delta, icon: Icon, tone, down }) => (
          <div className="metric" key={id}>
            <div className="metric-label">
              <span className={`metric-icon tone-${tone}`}>
                <Icon size={15} />
              </span>
              {t(id)}
            </div>
            <div className="metric-value">{value}</div>
            <div className="metric-comparison">
              <span className="trend">
                {down ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
                {delta}
              </span>
              <span>{t('previousPeriod')}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="overview-grid charts-grid">
        <section className="surface chart-card">
          <div className="section-heading">
            <div>
              <h2>{t('callActivity')}</h2>
              <p>{t('callVolume')}</p>
            </div>
            <Legend
              entries={[
                [t('inbound'), 'var(--chart-1)'],
                [t('outbound'), 'var(--chart-2)']
              ]}
            />
          </div>
          <div className="area-chart" dir="ltr" aria-label={t('callVolumeByDate')}>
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
                  tickFormatter={tickLabel}
                  padding={{ left: 3, right: 3 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={tick}
                  tickCount={5}
                  tickFormatter={(value: number) => number.format(value)}
                  width={34}
                  allowDecimals={false}
                />
                <Tooltip
                  content={<ChartTip language={language} />}
                  labelFormatter={(value) => dates.format(Number(value))}
                  cursor={{ stroke: 'var(--chart-cursor)', strokeDasharray: '4 4' }}
                />
                <Area
                  type="monotone"
                  dataKey="inbound"
                  name={t('inbound')}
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
                  name={t('outbound')}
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
              <h2>{t('customerActivity')}</h2>
              <p>{t('customerActivityDescription')}</p>
            </div>
            <Activity className="section-icon" size={17} />
          </div>
          <div className="customer-chart-top">
            <b>{number.format(newCustomers + returning)}</b>
            <span>{t('engagedContacts')}</span>
          </div>
          <div className="bar-chart" dir="ltr" aria-label={t('engagedByDate')}>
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
                  tickFormatter={(value: number) => day.format(value)}
                />
                <YAxis hide />
                <Tooltip
                  content={<ChartTip language={language} />}
                  labelFormatter={(value) => dates.format(Number(value))}
                  cursor={{ fill: 'var(--hover)' }}
                />
                <Bar
                  dataKey="returning"
                  name={t('returning')}
                  stackId="customers"
                  fill="var(--chart-3)"
                  isAnimationActive={!reduced}
                  animationDuration={220}
                />
                <Bar
                  dataKey="new"
                  name={t('new')}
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
              [t('new'), 'var(--chart-1)'],
              [t('returning'), 'var(--chart-3)']
            ]}
          />
        </section>
      </div>

      {analytics ? (
        <section className="surface analytics-breakdown">
          <div className="section-heading">
            <div>
              <h2>{t('callDistribution')}</h2>
              <p>{t('callDistributionDescription')}</p>
            </div>
          </div>
          <div className="distribution" aria-hidden="true">
            <i style={{ flex: inbound }} />
            <i style={{ flex: outbound }} />
          </div>
          <div className="distribution-labels">
            <span>
              <b>{number.format(inbound)}</b> {t('inboundCountLabel')}
            </span>
            <span>
              <b>{number.format(outbound)}</b> {t('outboundCountLabel')}
            </span>
          </div>
        </section>
      ) : (
        <>
          <div className="overview-grid lower-grid">
            <section className="surface conversations-card">
              <div className="section-heading">
                <div>
                  <h2>{t('recentConversations')}</h2>
                  <p>{t('recentConversationsDescription')}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-action"
                  onClick={() => go('conversations')}
                >
                  {t('viewAll')} <ArrowRight className="mirror-rtl" size={14} />
                </Button>
              </div>
              <div className="conversation-list">
                {calls.slice(0, 4).map((call) => {
                  const display = displayCall(call, language)
                  return (
                    <button
                      className="conversation-row"
                      key={call.id}
                      onClick={() => openCall(call)}
                    >
                      <Avatar name={display.customer.name} tone={call.customer.tone} />
                      <span className="conversation-person">
                        <strong>{display.customer.name}</strong>
                        <small>{display.customer.company}</small>
                      </span>
                      <span className="conversation-subject">{display.subject}</span>
                      <span className="conversation-time">
                        <DirectionIcon call={call} />
                        {call.duration ? (
                          <bdi dir="ltr">{formatDuration(call.duration, language)}</bdi>
                        ) : (
                          t('email')
                        )}
                      </span>
                      <ArrowUpRight className="row-arrow mirror-rtl" size={14} />
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="surface insight-card">
              <div className="section-heading">
                <div className="insight-heading">
                  <span className="insight-emblem">
                    <AudioLines size={17} />
                  </span>
                  <div>
                    <h2>{t('intelligenceBrief')}</h2>
                    <p>{t('sampleInsights')}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('openIntelligence')}
                  onClick={() => go('intelligence')}
                >
                  <ArrowUpRight className="mirror-rtl" size={17} />
                </Button>
              </div>
              <div className="brief-list">
                {insights
                  .slice(0, 3)
                  .map((source) => displayInsight(source, language))
                  .map((insight) => (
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
                <h2>{t('followUps')}</h2>
                <p>
                  {t('openTasks', {
                    count: tasks.filter((task) => !completed.includes(task.id)).length
                  })}
                </p>
              </div>
              <ArrowDown size={16} className="section-icon" />
            </div>
            <div className="follow-up-list">
              {tasks
                .map((source) => displayTask(source, language))
                .map((task) => (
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
                    <small>
                      {task.due === 'Today' ? t('today') : formatDemoDay(task.due, language)}
                    </small>
                  </label>
                ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
