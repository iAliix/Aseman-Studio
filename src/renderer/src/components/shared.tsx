import type { ReactNode } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  Mail,
  Search,
  type LucideIcon
} from 'lucide-react'
import { Button } from './ui/button'
import { ChoiceMenu } from './ui/overlays'
import { type Call, type Tone } from '@/lib/demo'

export function BrandMark({ className }: { className?: string }): React.JSX.Element {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M4 23.5 12.4 8.6a2 2 0 0 1 3.5 0l8.4 14.9M13.2 23.5l5.2-9.1a2 2 0 0 1 3.5 0l5.2 9.1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.9" cy="8.5" r="1.45" fill="currentColor" />
    </svg>
  )
}

export function Avatar({
  name,
  tone = 'violet',
  size = 'normal'
}: {
  name: string
  tone?: Tone
  size?: 'normal' | 'small' | 'large'
}): React.JSX.Element {
  return (
    <span aria-hidden="true" className={`avatar avatar-${size} tone-${tone}`}>
      {name
        .split(' ')
        .map((word) => word[0])
        .slice(0, 2)
        .join('')}
    </span>
  )
}

export function PageHeader({
  title,
  description,
  children
}: {
  title: string
  description: string
  children?: ReactNode
}): React.JSX.Element {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  )
}

export function Filter<T extends string>({
  value,
  options,
  onChange,
  icon: Icon,
  label
}: {
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
  icon?: LucideIcon
  label?: string
}): React.JSX.Element {
  const selected = options.find((option) => option.value === value)
  return (
    <ChoiceMenu
      value={value}
      options={options}
      onChange={onChange}
      trigger={
        <Button variant="outline" size="sm" aria-label={label}>
          {Icon && <Icon size={15} />}
          {selected?.label}
          <ChevronDown className="chevron" size={13} />
        </Button>
      }
    />
  )
}

export function SearchField({
  value,
  onChange,
  label
}: {
  value: string
  onChange: (value: string) => void
  label: string
}): React.JSX.Element {
  return (
    <label className="search-field">
      <Search size={15} />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        aria-label={label}
      />
    </label>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  children
}: {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}): React.JSX.Element {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={21} />
      </span>
      <strong>{title}</strong>
      <p>{description}</p>
      {children}
    </div>
  )
}

export function DirectionIcon({ call }: { call: Call }): React.JSX.Element {
  if (call.channel === 'Email')
    return <Mail size={14} className="direction-mail" aria-label="Email" />
  if (call.direction === 'Incoming')
    return (
      <ArrowDownLeft
        size={15}
        className={call.status === 'Missed' ? 'direction-missed' : 'direction-in'}
        aria-label="Incoming call"
      />
    )
  return <ArrowUpRight size={15} className="direction-out" aria-label="Outgoing call" />
}

export function Status({ children }: { children: string }): React.JSX.Element {
  const tone = ['Active', 'Completed', 'Positive'].includes(children)
    ? 'teal'
    : ['At risk', 'Needs attention', 'Missed'].includes(children)
      ? 'rose'
      : ['In onboarding', 'Voicemail'].includes(children)
        ? 'amber'
        : 'blue'
  return (
    <span className={`status tone-${tone}`}>
      <span />
      {children}
    </span>
  )
}
