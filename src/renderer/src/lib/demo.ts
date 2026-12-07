import {
  persianAnalyses,
  persianCustomers,
  persianInsights,
  persianSubjects,
  persianTasks
} from './demo.fa'
import type { Language } from './localization'

export type Page =
  | 'overview'
  | 'customers'
  | 'conversations'
  | 'calls'
  | 'intelligence'
  | 'analytics'
  | 'settings'
  | 'products'
export type Tone = 'violet' | 'teal' | 'blue' | 'amber' | 'rose'
export type CustomerStatus = 'Active' | 'In onboarding' | 'At risk' | 'Prospect'

export interface Customer {
  id: string
  name: string
  company: string
  role: string
  email: string
  status: CustomerStatus
  tone: Tone
  lastContact: string
}

export const customers: Customer[] = [
  {
    id: 'mara',
    name: 'Mara Chen',
    company: 'Forma Labs',
    role: 'Head of Operations',
    email: 'mara@formalabs.example',
    status: 'Active',
    tone: 'violet',
    lastContact: 'May 18'
  },
  {
    id: 'noah',
    name: 'Noah Williams',
    company: 'Meridian Health',
    role: 'Operations Director',
    email: 'noah@meridian.example',
    status: 'In onboarding',
    tone: 'blue',
    lastContact: 'May 18'
  },
  {
    id: 'sofia',
    name: 'Sofia Reyes',
    company: 'Palisade Studio',
    role: 'Co-founder',
    email: 'sofia@palisade.example',
    status: 'Active',
    tone: 'teal',
    lastContact: 'May 18'
  },
  {
    id: 'jonas',
    name: 'Jonas Berg',
    company: 'Kiteworks',
    role: 'VP of Customer Experience',
    email: 'jonas@kiteworks.example',
    status: 'At risk',
    tone: 'amber',
    lastContact: 'May 18'
  },
  {
    id: 'amira',
    name: 'Amira Patel',
    company: 'Norden Collective',
    role: 'Program Lead',
    email: 'amira@norden.example',
    status: 'Prospect',
    tone: 'rose',
    lastContact: 'May 17'
  },
  {
    id: 'evan',
    name: 'Evan Brooks',
    company: 'Cedar & Finch',
    role: 'Managing Director',
    email: 'evan@cedarfinch.example',
    status: 'Active',
    tone: 'blue',
    lastContact: 'May 16'
  },
  {
    id: 'ines',
    name: 'Inès Laurent',
    company: 'Atlas Supply',
    role: 'Account Director',
    email: 'ines@atlas.example',
    status: 'In onboarding',
    tone: 'violet',
    lastContact: 'May 16'
  },
  {
    id: 'theo',
    name: 'Theo Park',
    company: 'Ripple Systems',
    role: 'Customer Success Lead',
    email: 'theo@ripple.example',
    status: 'Prospect',
    tone: 'teal',
    lastContact: 'May 15'
  },
  {
    id: 'olivia',
    name: 'Olivia Shah',
    company: 'Vellum Works',
    role: 'Product Manager',
    email: 'olivia@vellum.example',
    status: 'Active',
    tone: 'rose',
    lastContact: 'May 14'
  },
  {
    id: 'luca',
    name: 'Luca Martin',
    company: 'Northstar Goods',
    role: 'Founder',
    email: 'luca@northstar.example',
    status: 'Active',
    tone: 'amber',
    lastContact: 'May 12'
  }
]

export type Sentiment = 'Positive' | 'Neutral' | 'Needs attention'
export type CallStatus = 'Completed' | 'Missed' | 'Voicemail'

export const statusLabels = {
  Active: 'active',
  Completed: 'completed',
  Positive: 'positive',
  'At risk': 'atRisk',
  'Needs attention': 'needsAttention',
  Missed: 'missed',
  'In onboarding': 'inOnboarding',
  Voicemail: 'voicemail',
  Neutral: 'neutral',
  Prospect: 'prospect'
} as const

export interface Call {
  id: string
  customer: Customer
  subject: string
  day: string
  time: string
  direction: 'Incoming' | 'Outgoing'
  duration: number
  status: CallStatus
  channel: 'Phone' | 'Email'
  recording: boolean
  analysis?: {
    summary: string
    sentiment: Sentiment
    action: string
    transcript: { at: number; speaker: 'agent' | 'customer'; text: string }[]
  }
}

const formaAnalysis: Call['analysis'] = {
  summary:
    'Mara confirmed the June 1 pilot for the operations team. The team is comfortable with the rollout once IT approves the shared permissions matrix. Mara asked for a short training session before the launch.',
  sentiment: 'Positive',
  action: 'Send the permissions matrix and offer two training times for next week.',
  transcript: [
    {
      at: 5,
      speaker: 'agent',
      text: 'Hi Mara, thanks for making time. Are you still aiming for June 1 for the pilot?'
    },
    {
      at: 18,
      speaker: 'customer',
      text: 'Yes. The operations team is ready. I just need IT to sign off on the permissions before we invite them.'
    },
    {
      at: 49,
      speaker: 'agent',
      text: 'I’ll send our permissions matrix this afternoon. We can cover the team’s setup in a short session next week.'
    },
    {
      at: 83,
      speaker: 'customer',
      text: 'That would be great. Send me a couple of training times and I’ll confirm with the team.'
    }
  ]
}

const meridianAnalysis: Call['analysis'] = {
  summary:
    'Noah reviewed the onboarding milestones and asked for access instructions for the support team. Meridian plans to run its first training session on Thursday.',
  sentiment: 'Positive',
  action: 'Share the support team access guide before Thursday’s training.',
  transcript: [
    {
      at: 8,
      speaker: 'customer',
      text: 'The onboarding plan looks good. We’re setting up our first training session this Thursday.'
    },
    {
      at: 31,
      speaker: 'agent',
      text: 'I’ll send the access guide so the support team can sign in before the session.'
    },
    {
      at: 65,
      speaker: 'customer',
      text: 'Perfect. I’ll share it with our team leads as soon as it arrives.'
    }
  ]
}

const kiteAnalysis: Call['analysis'] = {
  summary:
    'Jonas raised a recurring recording export issue. His QA team is reviewing calls manually while support investigates. He asked for an update before Wednesday’s team review.',
  sentiment: 'Needs attention',
  action: 'Confirm the export investigation with support and email Jonas by Wednesday.',
  transcript: [
    {
      at: 14,
      speaker: 'customer',
      text: 'We still can’t export the recordings from the shared queue. Our QA team is doing the review manually.'
    },
    {
      at: 46,
      speaker: 'agent',
      text: 'I’ll ask support to reproduce it against the shared queue and send you an update.'
    },
    {
      at: 71,
      speaker: 'customer',
      text: 'Thanks. We have a team review on Wednesday, so an update before then would help.'
    }
  ]
}

const palisadeAnalysis: Call['analysis'] = {
  summary:
    'Sofia confirmed receipt of the revised renewal terms. Her finance lead will review the renewal this week and respond by Friday.',
  sentiment: 'Neutral',
  action: 'Check in Friday if finance hasn’t responded.',
  transcript: [
    {
      at: 5,
      speaker: 'customer',
      text: 'Thanks for sending the revised terms. I’ve forwarded them to our finance lead for review.'
    },
    {
      at: 28,
      speaker: 'customer',
      text: 'We should have a decision by Friday. I’ll let you know if she has any questions.'
    }
  ]
}

type CallSeed = [
  customer: string,
  subject: string,
  day: string,
  time: string,
  direction: Call['direction'],
  duration: number,
  status: CallStatus,
  channel?: Call['channel'],
  analysis?: Call['analysis']
]
const seeds: CallSeed[] = [
  [
    'mara',
    'Pilot rollout planning',
    'May 18',
    '10:42 AM',
    'Incoming',
    504,
    'Completed',
    'Phone',
    formaAnalysis
  ],
  [
    'noah',
    'Onboarding check-in',
    'May 18',
    '10:16 AM',
    'Outgoing',
    372,
    'Completed',
    'Phone',
    meridianAnalysis
  ],
  [
    'sofia',
    'Renewal terms',
    'May 18',
    '9:48 AM',
    'Incoming',
    0,
    'Completed',
    'Email',
    palisadeAnalysis
  ],
  [
    'jonas',
    'Recording export issue',
    'May 18',
    '9:21 AM',
    'Incoming',
    704,
    'Completed',
    'Phone',
    kiteAnalysis
  ],
  ['amira', 'Introductory call', 'May 17', '3:06 PM', 'Incoming', 0, 'Missed'],
  ['evan', 'Quarterly account review', 'May 16', '2:34 PM', 'Outgoing', 937, 'Completed'],
  ['ines', 'Account setup', 'May 16', '11:20 AM', 'Outgoing', 418, 'Completed'],
  ['theo', 'Pricing and next steps', 'May 15', '4:03 PM', 'Incoming', 44, 'Voicemail'],
  ['olivia', 'Team access request', 'May 14', '11:53 AM', 'Incoming', 215, 'Completed'],
  ['mara', 'Pilot scope', 'May 14', '9:20 AM', 'Outgoing', 526, 'Completed'],
  [
    'noah',
    'Confirm onboarding milestones',
    'May 13',
    '1:10 PM',
    'Outgoing',
    0,
    'Completed',
    'Email'
  ],
  ['luca', 'Billing contact update', 'May 12', '10:30 AM', 'Outgoing', 179, 'Completed']
]

export const calls: Call[] = seeds.map(
  (
    [customer, subject, day, time, direction, duration, status, channel = 'Phone', analysis],
    index
  ) => ({
    id: `as-${1048 - index}`,
    customer: customers.find((entry) => entry.id === customer)!,
    subject,
    day,
    time,
    direction,
    duration,
    status,
    channel,
    analysis,
    recording: channel === 'Phone' && duration > 0
  })
)

export type InsightKind = 'Follow-up' | 'Risk' | 'Summary'
export const insights: {
  id: string
  callId: string
  kind: InsightKind
  title: string
  description: string
}[] = [
  {
    id: 'forma',
    callId: 'as-1048',
    kind: 'Follow-up',
    title: 'Forma Labs is ready to pilot',
    description: 'Send Mara the permissions matrix ahead of the June 1 rollout.'
  },
  {
    id: 'kite',
    callId: 'as-1045',
    kind: 'Risk',
    title: 'Recording exports need attention',
    description: 'Kiteworks has a team review Wednesday and needs an update.'
  },
  {
    id: 'meridian',
    callId: 'as-1047',
    kind: 'Summary',
    title: 'Meridian’s onboarding is on track',
    description: 'The support team will train on Thursday. Share the access guide first.'
  },
  {
    id: 'palisade',
    callId: 'as-1046',
    kind: 'Follow-up',
    title: 'Palisade is reviewing renewal terms',
    description: 'Finance expects to respond by Friday.'
  }
]

export const tasks = [
  { id: 'permissions', title: 'Send permissions matrix', company: 'Forma Labs', due: 'Today' },
  { id: 'exports', title: 'Check recording export issue', company: 'Kiteworks', due: 'May 20' },
  { id: 'access', title: 'Share the team access guide', company: 'Meridian Health', due: 'May 21' }
]

export function displayCustomer(customer: Customer, language: Language): Customer {
  return language === 'fa' ? { ...customer, ...persianCustomers[customer.id] } : customer
}

export function displayCall(call: Call, language: Language): Call {
  if (language === 'en') return call
  const analysis = persianAnalyses[call.id]
  return {
    ...call,
    customer: displayCustomer(call.customer, language),
    subject: persianSubjects[call.id] ?? call.subject,
    analysis:
      call.analysis && analysis
        ? {
            ...call.analysis,
            summary: analysis.summary,
            action: analysis.action,
            transcript: call.analysis.transcript.map((line) => ({
              ...line,
              text: analysis.lines[line.at] ?? line.text
            }))
          }
        : call.analysis
  }
}

export function displayInsight(
  insight: (typeof insights)[number],
  language: Language
): (typeof insights)[number] {
  return language === 'fa' ? { ...insight, ...persianInsights[insight.id] } : insight
}

export function displayTask(
  task: (typeof tasks)[number],
  language: Language
): (typeof tasks)[number] {
  return language === 'fa' ? { ...task, ...persianTasks[task.id] } : task
}

export function normalizeSearch(value: string): string {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}|\u200c|\u200d|\u0640/gu, '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 0x0f))
    .trim()
}

export function includesQuery(query: string, ...fields: string[]): boolean {
  return normalizeSearch(fields.join(' ')).includes(normalizeSearch(query))
}
