import { useState } from 'react'
import {
  ArrowRight,
  AudioLines,
  CircleAlert,
  CornerUpRight,
  ListFilter,
  SearchX
} from 'lucide-react'
import { EmptyState, Filter, PageHeader, SearchField, Status } from '@/components/shared'
import { Button } from '@/components/ui/button'
import {
  calls,
  displayCall,
  displayInsight,
  includesQuery,
  insights,
  statusLabels,
  type Call,
  type InsightKind
} from '@/lib/demo'
import { formatDemoDay, useLocale } from '@/lib/localization'

const options = [
  { value: 'all', label: 'allInsights' },
  { value: 'Follow-up', label: 'followUps' },
  { value: 'Risk', label: 'needsAttention' },
  { value: 'Summary', label: 'summaries' }
] as const
const styles = {
  'Follow-up': { icon: CornerUpRight, tone: 'violet', label: 'followUp' },
  Risk: { icon: CircleAlert, tone: 'amber', label: 'risk' },
  Summary: { icon: AudioLines, tone: 'teal', label: 'summary' }
}

export function Intelligence({ open }: { open: (call: Call) => void }): React.JSX.Element {
  const { t, language } = useLocale()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<InsightKind | 'all'>('all')
  const rows = insights.flatMap((source) => {
    const call = calls.find((record) => record.id === source.callId)
    if (!call) return []
    const display = displayCall(call, language)
    const insight = displayInsight(source, language)
    if (
      !call?.analysis ||
      (filter !== 'all' && filter !== insight.kind) ||
      !includesQuery(
        query,
        insight.title,
        insight.description,
        call.customer.company,
        call.customer.name,
        call.analysis.sentiment,
        display.customer.company,
        display.customer.name,
        t(statusLabels[call.analysis.sentiment]),
        source.title,
        source.description
      )
    )
      return []
    return display.analysis ? [{ insight, call, display, analysis: display.analysis }] : []
  })

  return (
    <div className="page intelligence-page">
      <PageHeader title={t('intelligence')} description={t('intelligenceDescription')}>
        <span className="sample-label">
          <AudioLines size={14} /> {t('sampleAI')}
        </span>
      </PageHeader>
      <div className="intelligence-toolbar">
        <SearchField value={query} onChange={setQuery} label={t('searchInsights')} />
        <Filter
          value={filter}
          options={options}
          onChange={setFilter}
          icon={ListFilter}
          label={t('insightType')}
        />
      </div>
      {rows.length ? (
        <section className="surface intelligence-feed" aria-label={t('conversationInsights')}>
          {rows.map(({ insight, call, display, analysis }) => {
            const { icon: Icon, tone } = styles[insight.kind]
            return (
              <article className="insight-entry" key={insight.id}>
                <span className={`entry-icon tone-${tone}`}>
                  <Icon size={19} />
                </span>
                <div className="entry-body">
                  <div className="entry-meta">
                    <span>{t(styles[insight.kind].label)}</span>
                    <span>{display.customer.company}</span>
                    <span>{formatDemoDay(call.day, language)}</span>
                  </div>
                  <h2>{insight.title}</h2>
                  <p>{analysis.summary}</p>
                  <div className="entry-action">
                    <CornerUpRight className="mirror-rtl" size={14} />
                    <span>{analysis.action}</span>
                  </div>
                </div>
                <div className="entry-controls">
                  <Status>{analysis.sentiment}</Status>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-action"
                    onClick={() => open(call)}
                  >
                    {t('openConversation')} <ArrowRight className="mirror-rtl" size={14} />
                  </Button>
                </div>
              </article>
            )
          })}
        </section>
      ) : (
        <section className="surface">
          <EmptyState
            icon={SearchX}
            title={t('noInsights')}
            description={t('noInsightsDescription')}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('')
                setFilter('all')
              }}
            >
              {t('clearFilters')}
            </Button>
          </EmptyState>
        </section>
      )}
    </div>
  )
}
