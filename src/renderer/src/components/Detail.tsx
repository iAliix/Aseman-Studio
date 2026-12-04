import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  AudioLines,
  Building2,
  CheckCircle2,
  Clock3,
  Copy,
  Headphones,
  Mail,
  Pause,
  Phone,
  Play,
  X
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Tabs } from 'radix-ui'
import { toast } from 'sonner'
import { Avatar, DirectionIcon, EmptyState, Status } from './shared'
import { Button } from './ui/button'
import { Tip } from './ui/overlays'
import { calls, formatDuration, type Call, type Customer } from '@/lib/demo'

export type DetailSelection =
  { kind: 'call'; call: Call; fromCustomer?: Customer } | { kind: 'customer'; customer: Customer }

const waveform = Array.from({ length: 68 }, (_, index) => {
  const envelope = Math.abs(Math.sin(index * 0.18)) * 0.8 + 0.2
  return 12 + Math.round(82 * envelope * Math.abs(Math.sin(index * 1.77 + 0.6)))
})

function Playback({
  duration,
  time,
  seek
}: {
  duration: number
  time: number
  seek: (time: number) => void
}): React.JSX.Element {
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      const next = Math.min(duration, time + 1)
      seek(next)
      if (next === duration) setPlaying(false)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [duration, playing, seek, time])

  return (
    <div className="playback">
      <div className="playback-heading">
        <span>
          <Headphones size={15} /> Recording
        </span>
        <small>Playback simulation</small>
      </div>
      <div className="playback-controls">
        <Button
          variant="default"
          size="icon"
          aria-label={playing ? 'Pause simulated recording' : 'Play simulated recording'}
          onClick={() => {
            if (!playing && time === duration) seek(0)
            setPlaying(!playing)
          }}
        >
          {playing ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" />
          )}
        </Button>
        <div className="waveform">
          <div aria-hidden="true">
            {waveform.map((height, index) => (
              <i
                key={index}
                data-current={index / waveform.length < time / duration}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={duration}
            value={time}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label="Recording position"
            aria-valuetext={`${formatDuration(time)} of ${formatDuration(duration)}`}
          />
        </div>
      </div>
      <div className="waveform-time">
        <span>{formatDuration(time)}</span>
        <span>{formatDuration(duration)}</span>
      </div>
    </div>
  )
}

function CallDetail({
  call,
  showCustomer
}: {
  call: Call
  showCustomer: (customer: Customer) => void
}): React.JSX.Element {
  const [time, setTime] = useState(0)
  const [tab, setTab] = useState('summary')
  const customer = call.customer
  const analysis = call.analysis
  const currentLine = analysis?.transcript.findLast((line) => line.at <= time)

  return (
    <>
      <div className="detail-scroll">
        <div className="detail-intro">
          <button className="contact-link" onClick={() => showCustomer(customer)}>
            <Avatar name={customer.name} tone={customer.tone} size="large" />
            <span>
              <strong>{customer.name}</strong>
              <small>{customer.company}</small>
            </span>
            <ArrowUpRight size={14} />
          </button>
          <h2>{call.subject}</h2>
          <p>
            {call.day} · {call.time} <Status>{call.status}</Status>
          </p>
        </div>
        {call.recording && <Playback duration={call.duration} time={time} seek={setTime} />}
        <Tabs.Root value={tab} onValueChange={setTab}>
          <Tabs.List className="record-tabs detail-tabs" aria-label="Conversation details">
            <Tabs.Trigger value="summary">Analysis</Tabs.Trigger>
            <Tabs.Trigger value="transcript">
              {call.channel === 'Email' ? 'Message' : 'Transcript'}
            </Tabs.Trigger>
            <Tabs.Trigger value="timeline">Timeline</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="summary" className="detail-tab-content">
            {analysis ? (
              <>
                <div className="detail-section">
                  <div className="detail-section-title">
                    <h3>Summary</h3>
                    <span className="sample-label">
                      <AudioLines size={13} /> Sample AI analysis
                    </span>
                  </div>
                  <p>{analysis.summary}</p>
                </div>
                <div className="detail-section sentiment-section">
                  <h3>Customer sentiment</h3>
                  <Status>{analysis.sentiment}</Status>
                </div>
                <div className="detail-section">
                  <h3>Action item</h3>
                  <div className="action-item">
                    <CheckCircle2 size={16} />
                    <p>{analysis.action}</p>
                    <Tip label="Copy action item">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Copy action item"
                        onClick={() =>
                          void navigator.clipboard.writeText(analysis.action).then(
                            () => toast.success('Action item copied'),
                            () => toast.error('Couldn’t copy action item')
                          )
                        }
                      >
                        <Copy size={14} />
                      </Button>
                    </Tip>
                  </div>
                </div>
                <div className="detail-section">
                  <h3>Follow-up recommendation</h3>
                  <p>
                    {analysis.sentiment === 'Needs attention'
                      ? 'Share an update on the investigation with the customer before the next team review.'
                      : analysis.sentiment === 'Neutral'
                        ? 'Give the customer time to review the terms, then check whether finance has any questions.'
                        : 'Confirm the next step by email so the customer can share it with their team.'}
                  </p>
                </div>
              </>
            ) : (
              <EmptyState
                icon={AudioLines}
                title="No sample analysis"
                description="This conversation has no prepared summary or follow-up."
              />
            )}
          </Tabs.Content>
          <Tabs.Content value="transcript" className="detail-tab-content">
            {analysis?.transcript.length ? (
              <div className="transcript-list">
                {analysis.transcript.map((line) => (
                  <div
                    data-current={line === currentLine && call.recording}
                    className="transcript-line"
                    key={line.at}
                  >
                    {call.recording && (
                      <button
                        className="timestamp"
                        onClick={() => setTime(line.at)}
                        aria-label={`Seek to ${formatDuration(line.at)}`}
                      >
                        {formatDuration(line.at)}
                      </button>
                    )}
                    <div>
                      <strong>{line.speaker === 'agent' ? 'Alex Morgan' : customer.name}</strong>
                      <p>{line.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Headphones}
                title="No transcript available"
                description="A sample transcript isn’t available for this conversation."
              />
            )}
          </Tabs.Content>
          <Tabs.Content value="timeline" className="detail-tab-content">
            <ol className="timeline">
              <li>
                <span>
                  <Phone size={14} />
                </span>
                <div>
                  <strong>
                    {call.channel === 'Email' ? 'Email received' : `${call.direction} call`}
                  </strong>
                  <small>
                    {call.day} · {call.time}
                  </small>
                </div>
              </li>
              <li>
                <span>
                  <Clock3 size={14} />
                </span>
                <div>
                  <strong>{call.status}</strong>
                  <small>
                    {call.duration
                      ? `${formatDuration(call.duration)} elapsed`
                      : 'No call duration'}
                  </small>
                </div>
              </li>
              {analysis && (
                <li>
                  <span>
                    <AudioLines size={14} />
                  </span>
                  <div>
                    <strong>Sample analysis available</strong>
                    <small>Summary, sentiment, and follow-up</small>
                  </div>
                </li>
              )}
            </ol>
          </Tabs.Content>
        </Tabs.Root>
      </div>
    </>
  )
}

function CustomerDetail({
  customer,
  openCall
}: {
  customer: Customer
  openCall: (call: Call) => void
}): React.JSX.Element {
  const history = calls.filter((call) => call.customer.id === customer.id)
  return (
    <div className="detail-scroll">
      <div className="detail-intro customer-intro">
        <Avatar name={customer.name} tone={customer.tone} size="large" />
        <h2>{customer.name}</h2>
        <p>
          {customer.role} <Status>{customer.status}</Status>
        </p>
      </div>
      <div className="contact-facts">
        <div>
          <Building2 size={15} />
          <span>Company</span>
          <strong>{customer.company}</strong>
        </div>
        <div>
          <Mail size={15} />
          <span>Email</span>
          <button
            className="copy-link"
            title={customer.email}
            onClick={() =>
              void navigator.clipboard.writeText(customer.email).then(
                () => toast.success('Email address copied'),
                () => toast.error('Couldn’t copy email address')
              )
            }
          >
            {customer.email}
            <Copy size={13} />
          </button>
        </div>
        <div>
          <Clock3 size={15} />
          <span>Last contact</span>
          <strong>{customer.lastContact}, 2026</strong>
        </div>
      </div>
      <section className="customer-history">
        <h3>Recent communication</h3>
        {history.length ? (
          history.map((call) => (
            <button key={call.id} onClick={() => openCall(call)} className="history-row">
              <span className="history-icon">
                <DirectionIcon call={call} />
              </span>
              <span>
                <strong>{call.subject}</strong>
                <small>
                  {call.day} · {call.time}
                </small>
              </span>
              <ArrowUpRight size={14} />
            </button>
          ))
        ) : (
          <EmptyState
            icon={Mail}
            title="No recent communication"
            description="This contact has no conversations in the sample history."
          />
        )}
      </section>
    </div>
  )
}

export function Detail({
  selection,
  close,
  change
}: {
  selection: DetailSelection
  close: () => void
  change: (selection: DetailSelection) => void
}): React.JSX.Element {
  const reduce = useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const title =
    selection.kind === 'call'
      ? selection.call.channel === 'Email'
        ? 'Email details'
        : 'Call details'
      : 'Customer details'

  useEffect(() => closeRef.current?.focus({ preventScroll: true }), [])

  return (
    <motion.aside
      className="detail-panel"
      aria-label={title}
      initial={reduce ? false : { opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
      transition={{ duration: reduce ? 0 : 0.18, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div className="detail-chrome">
        {selection.kind === 'call' && selection.fromCustomer && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to customer"
            onClick={() =>
              selection.fromCustomer &&
              change({ kind: 'customer', customer: selection.fromCustomer })
            }
          >
            <ArrowLeft size={16} />
          </Button>
        )}
        <strong>{title}</strong>
        {selection.kind === 'call' && <span>{selection.call.id.toUpperCase()}</span>}
        <Tip label="Close details (Esc)">
          <Button
            ref={closeRef}
            variant="ghost"
            size="icon"
            className="details-close"
            aria-label="Close details"
            onClick={close}
          >
            <X size={17} />
          </Button>
        </Tip>
      </div>
      {selection.kind === 'call' ? (
        <CallDetail
          key={selection.call.id}
          call={selection.call}
          showCustomer={(customer) => change({ kind: 'customer', customer })}
        />
      ) : (
        <CustomerDetail
          key={selection.customer.id}
          customer={selection.customer}
          openCall={(call) => change({ kind: 'call', call, fromCustomer: selection.customer })}
        />
      )}
    </motion.aside>
  )
}
