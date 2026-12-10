import type { ApplicationStatus } from '../applications/data'
import {
  APPLICATIONS,
  APPLICATION_STATUS_LABEL,
  REVIEWER,
  fullName,
  initials,
} from '../applications/data'

/**
 * Employer messages.
 *
 * There is no messaging service behind the gateway yet, so this feature runs on
 * a local conversation store (see `store.ts`). The shapes stay intentionally
 * close to what a future conversation/thread API would need: a contact, an
 * optional application context, an ordered message list, and an unread count.
 *
 * Candidate contacts are derived from the seeded employer applications so a
 * thread can open the exact application it belongs to.
 */

export type MessageSender = 'ME' | 'THEM' | 'SYSTEM'

export type MessageContactKind = 'CANDIDATE' | 'TEAM'

export interface MessageContact {
  id: string
  kind: MessageContactKind
  name: string
  initials: string
  role: string
  email: string
  /** Candidate threads carry the application they are about. */
  applicationId?: number
  jobId?: number
  jobTitle?: string
  applicationStatus?: ApplicationStatus
  aiScore?: number | null
}

export interface ChatMessage {
  id: string
  sender: MessageSender
  body: string
  sentAt: string
  authorName: string
}

export interface Conversation {
  id: string
  contact: MessageContact
  /** Short internal topic, mainly for teammate threads. */
  subject?: string
  messages: ChatMessage[]
  unreadCount: number
  updatedAt: string
}

export interface MessageTemplate {
  id: string
  label: string
  description: string
  body: string
}

export type MessageFilter = 'ALL' | 'UNREAD' | 'CANDIDATES' | 'TEAM'

export const MESSAGE_FILTER_LABEL: Record<MessageFilter, string> = {
  ALL: 'All',
  UNREAD: 'Unread',
  CANDIDATES: 'Candidates',
  TEAM: 'Team',
}

/**
 * Fixed demo clock, shared with the rest of the employer workspace. New
 * messages use this time so the seeded conversation timeline stays coherent.
 */
export const MESSAGE_NOW = '2025-12-05T18:30:00Z'

export const ME = {
  name: REVIEWER.name,
  initials: REVIEWER.initials,
  role: REVIEWER.role,
} as const

export const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: 'interview-invite',
    label: 'Interview invite',
    description: 'Offer two interview windows and keep the next step concrete.',
    body: 'Hi {{first}}, thanks for the conversation. Would you be available for a 30-minute interview this week? I can offer Thursday or Friday afternoon — let me know what works.',
  },
  {
    id: 'portfolio-request',
    label: 'Portfolio request',
    description: 'Ask for one project that shows how the candidate works.',
    body: 'Hi {{first}}, your application for {{job}} caught my attention. Could you share a short portfolio or one project that best shows how you work?',
  },
  {
    id: 'screening-follow-up',
    label: 'Screening follow-up',
    description: 'Open the door for context the resume does not show.',
    body: 'Hi {{first}}, I’ve been reviewing your application for {{job}}. Could you tell me a little more about the scale and impact of your most recent project?',
  },
  {
    id: 'offer-next-step',
    label: 'Offer next steps',
    description: 'Move a finalist toward the written offer.',
    body: 'Hi {{first}}, we’d like to move forward. I’ll send the written offer today; reply here if you’d like to walk through the details first.',
  },
]

function candidateContact(applicationId: number): MessageContact {
  const application = APPLICATIONS.find((entry) => entry.id === applicationId)
  if (!application) throw new Error(`Missing seeded application ${applicationId}`)

  return {
    id: `application-${application.id}`,
    kind: 'CANDIDATE',
    name: fullName(application.candidate),
    initials: initials(application.candidate),
    role: application.resume.personalInfo.headline,
    email: application.candidate.email,
    applicationId: application.id,
    jobId: application.job.id,
    jobTitle: application.job.title,
    applicationStatus: application.status,
    aiScore: application.screening.aiScore,
  }
}

const TEAM_CONTACT: MessageContact = {
  id: 'team-sadia-rahman',
  kind: 'TEAM',
  name: 'Sadia Rahman',
  initials: 'SR',
  role: 'Hiring manager',
  email: 'sadia.rahman@zoshtech.io',
}

export const MESSAGE_CONTACTS: MessageContact[] = [
  ...APPLICATIONS.map((application) => candidateContact(application.id)).sort((a, b) =>
    a.name.localeCompare(b.name),
  ),
  TEAM_CONTACT,
]

function contactFor(applicationId: number) {
  return candidateContact(applicationId)
}

function message(
  id: string,
  sender: MessageSender,
  body: string,
  sentAt: string,
  authorName: string,
): ChatMessage {
  return { id, sender, body, sentAt, authorName }
}

/**
 * Seven seeded threads: four candidate conversations with live application
 * context, one earlier candidate follow-up, one hired candidate, and one
 * internal thread with the hiring manager. Three unread messages are spread
 * across the two newest threads, matching the sidebar badge.
 */
export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-ayesha',
    contact: contactFor(9101),
    messages: [
      message(
        'msg-ayesha-1',
        'THEM',
        'Hi Farhan — thanks for reaching out. I’d be glad to walk through the checkout platform work.',
        '2025-12-04T15:05:00Z',
        'Ayesha Rahman',
      ),
      message(
        'msg-ayesha-2',
        'ME',
        'Great. The part I’d most like to understand is the Kafka migration — what changed operationally after the cutover?',
        '2025-12-04T15:22:00Z',
        ME.name,
      ),
      message(
        'msg-ayesha-3',
        'THEM',
        'The biggest change was ownership. We moved each topic to a product team, added replay runbooks, and cut consumer-lag alerts to one page a day.',
        '2025-12-05T09:12:00Z',
        'Ayesha Rahman',
      ),
      message(
        'msg-ayesha-4',
        'THEM',
        'I can go deeper on the rollout and rollback plan. Would Thursday afternoon work for a 30-minute call?',
        '2025-12-05T09:14:00Z',
        'Ayesha Rahman',
      ),
    ],
    unreadCount: 0,
    updatedAt: '2025-12-05T09:14:00Z',
  },
  {
    id: 'conv-tanvir',
    contact: contactFor(9102),
    messages: [
      message(
        'msg-tanvir-1',
        'ME',
        'Hi Tanvir — I liked the onboarding flow in your portfolio. Could you share the research behind the empty-state decisions?',
        '2025-12-04T11:40:00Z',
        ME.name,
      ),
      message(
        'msg-tanvir-2',
        'THEM',
        'Thanks! The empty state came from six support calls; people were reading it as an error. I can send the research notes today.',
        '2025-12-05T10:40:00Z',
        'Tanvir Hasan',
      ),
    ],
    unreadCount: 1,
    updatedAt: '2025-12-05T10:40:00Z',
  },
  {
    id: 'conv-nusrat',
    contact: contactFor(9105),
    messages: [
      message(
        'msg-nusrat-1',
        'ME',
        'Hi Nusrat — your backend architecture experience looks relevant. Do you have a few minutes to talk about the role?',
        '2025-12-03T14:10:00Z',
        ME.name,
      ),
      message(
        'msg-nusrat-2',
        'THEM',
        'Thanks for reaching out. I’d like that. I’m finishing a Kafka migration this week, so Thursday or Friday works best.',
        '2025-12-03T16:02:00Z',
        'Nusrat Jahan',
      ),
      message(
        'msg-nusrat-3',
        'THEM',
        'Thursday after 2pm is open on my side. Happy to send over a project note beforehand.',
        '2025-12-04T08:45:00Z',
        'Nusrat Jahan',
      ),
    ],
    unreadCount: 2,
    updatedAt: '2025-12-04T08:45:00Z',
  },
  {
    id: 'conv-rafi',
    contact: contactFor(9104),
    messages: [
      message(
        'msg-rafi-1',
        'SYSTEM',
        'Rafi Ahmed moved to Interview scheduled.',
        '2025-12-03T13:02:00Z',
        'Hirely',
      ),
      message(
        'msg-rafi-2',
        'ME',
        'Hi Rafi — confirming our interview for Friday at 2pm. The panel will focus on frontend architecture and design systems.',
        '2025-12-03T17:26:00Z',
        ME.name,
      ),
      message(
        'msg-rafi-3',
        'THEM',
        'Perfect, Friday at 2 works. I’ll bring a short walkthrough of the component library I built.',
        '2025-12-03T17:32:00Z',
        'Rafi Ahmed',
      ),
    ],
    unreadCount: 0,
    updatedAt: '2025-12-03T17:32:00Z',
  },
  {
    id: 'conv-mira',
    contact: contactFor(9103),
    messages: [
      message(
        'msg-mira-1',
        'ME',
        'Hi Mira — the team enjoyed the pairing exercise. We’re preparing the next step and will have an update by Thursday.',
        '2025-12-02T10:15:00Z',
        ME.name,
      ),
      message(
        'msg-mira-2',
        'THEM',
        'Thanks, Farhan. Appreciate the update — Thursday works.',
        '2025-12-02T10:20:00Z',
        'Mira Chowdhury',
      ),
      message(
        'msg-mira-3',
        'SYSTEM',
        'Mira Chowdhury moved to Shortlisted.',
        '2025-12-02T10:26:00Z',
        'Hirely',
      ),
    ],
    unreadCount: 0,
    updatedAt: '2025-12-02T10:26:00Z',
  },
  {
    id: 'conv-sadia',
    contact: TEAM_CONTACT,
    subject: 'Backend interview loop',
    messages: [
      message(
        'msg-sadia-1',
        'THEM',
        'Morning — I’ve moved Rafi and Laila into the Friday panel. Can you take the architecture section for Rafi?',
        '2025-12-02T09:10:00Z',
        'Sadia Rahman',
      ),
      message(
        'msg-sadia-2',
        'ME',
        'Yes. I’ll use the checkout scenario and keep it to 20 minutes.',
        '2025-12-02T09:24:00Z',
        ME.name,
      ),
      message(
        'msg-sadia-3',
        'THEM',
        'Perfect. I’ll send the panel pack this afternoon. One flag: we still need a backup interviewer for the backend loop.',
        '2025-12-03T08:50:00Z',
        'Sadia Rahman',
      ),
    ],
    unreadCount: 0,
    updatedAt: '2025-12-03T08:50:00Z',
  },
  {
    id: 'conv-priya',
    contact: contactFor(9112),
    messages: [
      message(
        'msg-priya-1',
        'THEM',
        'Hi Farhan, I noticed my application is still marked as awaiting screening. Is there anything else you need from me?',
        '2025-12-01T13:35:00Z',
        'Priya Sen',
      ),
      message(
        'msg-priya-2',
        'ME',
        'Hi Priya — thanks for the nudge. Nothing missing; we’re finishing the first screening pass and will follow up.',
        '2025-12-01T15:12:00Z',
        ME.name,
      ),
    ],
    unreadCount: 0,
    updatedAt: '2025-12-01T15:12:00Z',
  },
]

export function conversationSnippet(conversation: Conversation) {
  const last = conversation.messages[conversation.messages.length - 1]
  if (!last) return 'No messages yet'

  const body = last.body.replace(/\s+/g, ' ').trim()
  if (last.sender === 'ME') return `You: ${body}`
  return body
}

export function contactLabel(contact: MessageContact) {
  return contact.kind === 'CANDIDATE'
    ? `${contact.name} · ${contact.jobTitle}`
    : `${contact.name} · Team`
}

export function statusLabel(contact: MessageContact) {
  if (contact.kind === 'TEAM') return contact.role
  return contact.applicationStatus ? APPLICATION_STATUS_LABEL[contact.applicationStatus] : 'Candidate'
}

export function fillTemplate(template: MessageTemplate, contact: MessageContact) {
  const firstName = contact.name.split(/\s+/)[0] ?? contact.name
  return template.body
    .replaceAll('{{first}}', firstName)
    .replaceAll('{{job}}', contact.jobTitle ?? 'the role')
}

const DAY_MS = 24 * 60 * 60 * 1000

function utcDayValue(value: string) {
  const date = new Date(value)
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

function isSameUtcDay(a: string, b: string) {
  return utcDayValue(a) === utcDayValue(b)
}

function isPreviousUtcDay(value: string, reference: string) {
  return utcDayValue(reference) - utcDayValue(value) === DAY_MS
}

const shortTime = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

const shortDay = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const weekdayDay = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function formatConversationTime(value: string) {
  if (isSameUtcDay(value, MESSAGE_NOW)) return shortTime.format(new Date(value))
  if (isPreviousUtcDay(value, MESSAGE_NOW)) return 'Yesterday'
  return shortDay.format(new Date(value))
}

export function formatMessageTime(value: string) {
  return shortTime.format(new Date(value))
}

export function formatDayDivider(value: string) {
  if (isSameUtcDay(value, MESSAGE_NOW)) return 'Today'
  if (isPreviousUtcDay(value, MESSAGE_NOW)) return 'Yesterday'
  return weekdayDay.format(new Date(value))
}

export function isUnread(conversation: Conversation) {
  return conversation.unreadCount > 0
}
