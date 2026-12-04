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
import { calls, includesQuery, insights, type Call, type InsightKind } from '@/lib/demo'

const options = [
  { value: 'all', label: 'All insights' },
  { value: 'Follow-up', label: 'Follow-ups' },
  { value: 'Risk', label: 'Needs attention' },
  { value: 'Summary', label: 'Summaries' }
] as const
const styles = {
  'Follow-up': { icon: CornerUpRight, tone: 'violet' },
  Risk: { icon: CircleAlert, tone: 'amber' },
  Summary: { icon: AudioLines, tone: 'teal' }
}

export function Intelligence({ open }: { open: (call: Call) => void }): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<InsightKind | 'all'>('all')
  const rows = insights.flatMap((insight) => {
    const call = calls.find((record) => record.id === insight.callId)
    if (
      !call?.analysis ||
      (filter !== 'all' && filter !== insight.kind) ||
      !includesQuery(
        query,
        insight.title,
        insight.description,
        call.customer.company,
        call.customer.name,
        call.analysis.sentiment
      )
    )
      return []
    return [{ insight, call, analysis: call.analysis }]
  })

  return (
    <div className="page intelligence-page">
      <PageHeader
        title="AI Intelligence"
        description="Review conversation summaries, customer sentiment, and follow-ups."
      >
        <span className="sample-label">
          <AudioLines size={14} /> Sample AI analysis
        </span>
      </PageHeader>
      <div className="intelligence-toolbar">
        <SearchField value={query} onChange={setQuery} label="Search insights" />
        <Filter
          value={filter}
          options={options}
          onChange={setFilter}
          icon={ListFilter}
          label="Insight type"
        />
      </div>
      {rows.length ? (
        <section className="surface intelligence-feed" aria-label="Conversation insights">
          {rows.map(({ insight, call, analysis }) => {
            const { icon: Icon, tone } = styles[insight.kind]
            return (
              <article className="insight-entry" key={insight.id}>
                <span className={`entry-icon tone-${tone}`}>
                  <Icon size={19} />
                </span>
                <div className="entry-body">
                  <div className="entry-meta">
                    <span>{insight.kind}</span>
                    <span>{call.customer.company}</span>
                    <span>{call.day}</span>
                  </div>
                  <h2>{insight.title}</h2>
                  <p>{analysis.summary}</p>
                  <div className="entry-action">
                    <CornerUpRight size={14} />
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
                    Open conversation <ArrowRight size={14} />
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
            title="No matching insights"
            description="Search by customer, company, or sentiment."
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('')
                setFilter('all')
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        </section>
      )}
    </div>
  )
}
