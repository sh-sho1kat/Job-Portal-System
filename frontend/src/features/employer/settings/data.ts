/**
 * Employer workspace settings — team roster and notification preferences.
 *
 * The user-service owns the account itself (identity, password, session —
 * `/profile`), and no team/notification endpoints exist behind the gateway
 * yet, so both blocks run on local state here.
 */

export type TeamRole = 'ADMIN' | 'HIRING_MANAGER' | 'RECRUITER' | 'VIEWER'

export const TEAM_ROLE_LABEL: Record<TeamRole, string> = {
  ADMIN: 'Admin',
  HIRING_MANAGER: 'Hiring manager',
  RECRUITER: 'Recruiter',
  VIEWER: 'Viewer',
}

export const TEAM_ROLE_ORDER: TeamRole[] = ['ADMIN', 'HIRING_MANAGER', 'RECRUITER', 'VIEWER']

export interface TeamMember {
  id: string
  name: string
  email: string
  role: TeamRole
  /** The signed-in account cannot be removed from the roster. */
  isSelf?: boolean
  /** Invited but not yet accepted. */
  pending?: boolean
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Farhan Kabir',
    email: 'farhan@zoshtech.io',
    role: 'ADMIN',
    isSelf: true,
  },
  {
    id: 'tm-2',
    name: 'Sadia Rahman',
    email: 'sadia.rahman@zoshtech.io',
    role: 'HIRING_MANAGER',
  },
  {
    id: 'tm-3',
    name: 'Imran Khan',
    email: 'imran.khan@zoshtech.io',
    role: 'RECRUITER',
    pending: true,
  },
]

export interface NotificationPrefs {
  newApplications: boolean
  messages: boolean
  interviewReminders: boolean
  weeklyDigest: boolean
  productUpdates: boolean
}

export const NOTIFICATION_DEFAULTS: NotificationPrefs = {
  newApplications: true,
  messages: true,
  interviewReminders: true,
  weeklyDigest: false,
  productUpdates: false,
}

export const NOTIFICATION_META: Array<{
  key: keyof NotificationPrefs
  title: string
  detail: string
}> = [
  {
    key: 'newApplications',
    title: 'New applications',
    detail: 'Email me when someone applies to one of my postings.',
  },
  {
    key: 'messages',
    title: 'Messages',
    detail: 'Email me when a candidate replies in a conversation.',
  },
  {
    key: 'interviewReminders',
    title: 'Interview reminders',
    detail: 'Remind me an hour before every scheduled interview.',
  },
  {
    key: 'weeklyDigest',
    title: 'Weekly hiring digest',
    detail: 'A Monday summary of applications, pipeline moves, and postings.',
  },
  {
    key: 'productUpdates',
    title: 'Product updates',
    detail: 'Occasional news about new Hirely employer features.',
  },
]
