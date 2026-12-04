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
import {
  calls,
  displayCall,
  displayCustomer,
  statusLabels,
  type Call,
  type Customer
} from '@/lib/demo'
import { formatDemoDay, formatDemoTime, formatDuration, useLocale } from '@/lib/localization'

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
  const { t, language } = useLocale()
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
          <Headphones size={15} /> {t('recording')}
        </span>
        <small>{t('simulatedPlayback')}</small>
      </div>
      <div className="playback-controls">
        <Button
          variant="default"
          size="icon"
          aria-label={t(playing ? 'pauseRecording' : 'playRecording')}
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
        <div className="waveform" dir="ltr">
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
            aria-label={t('recordingPosition')}
            aria-valuetext={t('durationPosition', {
              time: formatDuration(time, language),
              total: formatDuration(duration, language)
            })}
          />
        </div>
      </div>
      <div className="waveform-time" dir="ltr">
        <span>{formatDuration(time, language)}</span>
        <span>{formatDuration(duration, language)}</span>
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
  const { t, language } = useLocale()
  const [time, setTime] = useState(0)
  const [tab, setTab] = useState('summary')
  const display = displayCall(call, language)
  const { customer, analysis } = display
  const currentLine = analysis?.transcript.findLast((line) => line.at <= time)

  return (
    <>
      <div className="detail-scroll">
        <div className="detail-intro">
          <button className="contact-link" onClick={() => showCustomer(call.customer)}>
            <Avatar name={customer.name} tone={customer.tone} size="large" />
            <span>
              <strong>{customer.name}</strong>
              <small>{customer.company}</small>
            </span>
            <ArrowUpRight className="mirror-rtl" size={14} />
          </button>
          <h2>{display.subject}</h2>
          <p>
            {formatDemoDay(call.day, language)} · {formatDemoTime(call.time, language)}{' '}
            <Status>{call.status}</Status>
          </p>
        </div>
        {call.recording && <Playback duration={call.duration} time={time} seek={setTime} />}
        <Tabs.Root value={tab} onValueChange={setTab}>
          <Tabs.List className="record-tabs detail-tabs" aria-label={t('conversationDetails')}>
            <Tabs.Trigger value="summary">{t('analysis')}</Tabs.Trigger>
            <Tabs.Trigger value="transcript">
              {t(call.channel === 'Email' ? 'message' : 'transcript')}
            </Tabs.Trigger>
            <Tabs.Trigger value="timeline">{t('timeline')}</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="summary" className="detail-tab-content">
            {analysis ? (
              <>
                <div className="detail-section">
                  <div className="detail-section-title">
                    <h3>{t('summary')}</h3>
                    <span className="sample-label">
                      <AudioLines size={13} /> {t('sampleAI')}
                    </span>
                  </div>
                  <p>{analysis.summary}</p>
                </div>
                <div className="detail-section sentiment-section">
                  <h3>{t('customerSentiment')}</h3>
                  <Status>{analysis.sentiment}</Status>
                </div>
                <div className="detail-section">
                  <h3>{t('actionItem')}</h3>
                  <div className="action-item">
                    <CheckCircle2 size={16} />
                    <p>{analysis.action}</p>
                    <Tip label={t('copyAction')}>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t('copyAction')}
                        onClick={() =>
                          void navigator.clipboard.writeText(analysis.action).then(
                            () => toast.success(t('actionCopied')),
                            () => toast.error(t('actionCopyFailed'))
                          )
                        }
                      >
                        <Copy size={14} />
                      </Button>
                    </Tip>
                  </div>
                </div>
                <div className="detail-section">
                  <h3>{t('followUpRecommendation')}</h3>
                  <p>
                    {analysis.sentiment === 'Needs attention'
                      ? t('riskRecommendation')
                      : analysis.sentiment === 'Neutral'
                        ? t('neutralRecommendation')
                        : t('positiveRecommendation')}
                  </p>
                </div>
              </>
            ) : (
              <EmptyState
                icon={AudioLines}
                title={t('noAnalysis')}
                description={t('noAnalysisDescription')}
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
                        dir="ltr"
                        onClick={() => setTime(line.at)}
                        aria-label={t('seek', { time: formatDuration(line.at, language) })}
                      >
                        {formatDuration(line.at, language)}
                      </button>
                    )}
                    <div>
                      <strong>{line.speaker === 'agent' ? t('agent') : customer.name}</strong>
                      <p>{line.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Headphones}
                title={t('noTranscript')}
                description={t('noTranscriptDescription')}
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
                    {t(
                      call.channel === 'Email'
                        ? call.direction === 'Outgoing'
                          ? 'emailSent'
                          : 'emailReceived'
                        : call.direction === 'Incoming'
                          ? 'incomingCall'
                          : 'outgoingCall'
                    )}
                  </strong>
                  <small>
                    {formatDemoDay(call.day, language)} · {formatDemoTime(call.time, language)}
                  </small>
                </div>
              </li>
              <li>
                <span>
                  <Clock3 size={14} />
                </span>
                <div>
                  <strong>{t(statusLabels[call.status])}</strong>
                  <small>
                    {call.duration
                      ? t('elapsed', { time: formatDuration(call.duration, language) })
                      : t('noDuration')}
                  </small>
                </div>
              </li>
              {analysis && (
                <li>
                  <span>
                    <AudioLines size={14} />
                  </span>
                  <div>
                    <strong>{t('sampleAnalysisAvailable')}</strong>
                    <small>{t('analysisContents')}</small>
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
  const { t, language } = useLocale()
  const display = displayCustomer(customer, language)
  const history = calls.filter((call) => call.customer.id === customer.id)
  return (
    <div className="detail-scroll">
      <div className="detail-intro customer-intro">
        <Avatar name={display.name} tone={customer.tone} size="large" />
        <h2>{display.name}</h2>
        <p>
          {display.role} <Status>{customer.status}</Status>
        </p>
      </div>
      <div className="contact-facts">
        <div>
          <Building2 size={15} />
          <span>{t('company')}</span>
          <strong>{display.company}</strong>
        </div>
        <div>
          <Mail size={15} />
          <span>{t('email')}</span>
          <button
            className="copy-link"
            title={customer.email}
            onClick={() =>
              void navigator.clipboard.writeText(customer.email).then(
                () => toast.success(t('emailCopied')),
                () => toast.error(t('emailCopyFailed'))
              )
            }
          >
            <bdi dir="ltr">{customer.email}</bdi>
            <Copy size={13} />
          </button>
        </div>
        <div>
          <Clock3 size={15} />
          <span>{t('lastContact')}</span>
          <strong>{formatDemoDay(customer.lastContact, language, true)}</strong>
        </div>
      </div>
      <section className="customer-history">
        <h3>{t('recentCommunication')}</h3>
        {history.length ? (
          history.map((call) => (
            <button key={call.id} onClick={() => openCall(call)} className="history-row">
              <span className="history-icon">
                <DirectionIcon call={call} />
              </span>
              <span>
                <strong>{displayCall(call, language).subject}</strong>
                <small>
                  {formatDemoDay(call.day, language)} · {formatDemoTime(call.time, language)}
                </small>
              </span>
              <ArrowUpRight className="mirror-rtl" size={14} />
            </button>
          ))
        ) : (
          <EmptyState
            icon={Mail}
            title={t('noCommunication')}
            description={t('noCommunicationDescription')}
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
  const { t, direction } = useLocale()
  const reduce = useReducedMotion()
  const offset = direction === 'rtl' ? -16 : 16
  const panelRef = useRef<HTMLElement>(null)
  const title = t(
    selection.kind === 'call'
      ? selection.call.channel === 'Email'
        ? 'emailDetails'
        : 'callDetails'
      : 'customerDetails'
  )

  useEffect(() => panelRef.current?.focus({ preventScroll: true }), [])

  return (
    <motion.aside
      ref={panelRef}
      tabIndex={-1}
      className="detail-panel"
      aria-label={title}
      initial={reduce ? false : { opacity: 0, x: offset }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: offset }}
      transition={{ duration: reduce ? 0 : 0.18, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div className="detail-chrome">
        {selection.kind === 'call' && selection.fromCustomer && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('backToCustomer')}
            onClick={() =>
              selection.fromCustomer &&
              change({ kind: 'customer', customer: selection.fromCustomer })
            }
          >
            <ArrowLeft className="mirror-rtl" size={16} />
          </Button>
        )}
        <strong>{title}</strong>
        {selection.kind === 'call' && <bdi dir="ltr">{selection.call.id.toUpperCase()}</bdi>}
        <Tip label={t('closeDetailsShortcut')}>
          <Button
            variant="ghost"
            size="icon"
            className="details-close"
            aria-label={t('closeDetails')}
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
