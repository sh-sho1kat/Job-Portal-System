import { HugeiconsIcon } from '@hugeicons/react'
import { Briefcase01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'

import { cn } from '@/lib/utils'
import {
  conversationSnippet,
  formatConversationTime,
  statusLabel,
  type Conversation,
} from '../data'

interface ConversationRowProps {
  conversation: Conversation
  active: boolean
  onSelect: () => void
}

export function ConversationRow({ conversation, active, onSelect }: ConversationRowProps) {
  const { contact, unreadCount } = conversation
  const isTeam = contact.kind === 'TEAM'
  const unread = unreadCount > 0

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? 'true' : undefined}
      aria-label={`${contact.name}${unread ? `, ${unreadCount} unread` : ''}`}
      className={cn(
        'group relative flex w-full min-w-0 items-start gap-3 border-b border-[color:var(--border)] px-4 py-3.5 text-left outline-hidden transition-[background-color,box-shadow] duration-[var(--neu-duration)] last:border-b-0 hover:bg-[var(--neu-surface-soft)] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:px-5',
        active && 'bg-[var(--neu-surface-soft)] shadow-[var(--neu-shadow-inset)]',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-[0.02em] shadow-[var(--neu-shadow-raised-sm)]',
          isTeam
            ? 'bg-[var(--neu-surface)] text-[var(--muted-foreground)]'
            : 'bg-[var(--primary)] text-[var(--primary-foreground)]',
        )}
      >
        {contact.initials}
        {isTeam && (
          <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-raised-sm)]">
            <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} aria-hidden="true" className="size-2.5" />
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              'truncate text-[13px] leading-5 text-[var(--foreground)]',
              unread ? 'font-bold' : 'font-semibold',
            )}
          >
            {contact.name}
          </span>
          {unread && (
            <span className="flex min-w-[1.125rem] shrink-0 items-center justify-center rounded-full bg-[var(--primary)] px-1.5 py-0.5 text-[9px] font-bold leading-none text-[var(--primary-foreground)]">
              {unreadCount}
            </span>
          )}
          <span className="ml-auto shrink-0 text-[10px] font-medium tabular-nums text-[var(--muted-foreground)]">
            {formatConversationTime(conversation.updatedAt)}
          </span>
        </span>

        <span
          className={cn(
            'mt-0.5 block truncate text-[11.5px] leading-4',
            unread ? 'font-medium text-[var(--foreground)]' : 'text-[var(--muted-foreground)]',
          )}
        >
          {conversationSnippet(conversation)}
        </span>

        <span className="mt-1.5 flex min-w-0 items-center gap-1 text-[10px] leading-3.5 text-[var(--muted-foreground)]">
          <HugeiconsIcon
            icon={isTeam ? UserGroupIcon : Briefcase01Icon}
            strokeWidth={1.8}
            aria-hidden="true"
            className="size-3 shrink-0"
          />
          <span className="truncate">
            {isTeam ? conversation.subject ?? 'Internal thread' : contact.jobTitle}
          </span>
          <span aria-hidden="true" className="text-[var(--border)]">
            /
          </span>
          <span className="shrink-0">{statusLabel(contact)}</span>
        </span>
      </span>
    </button>
  )
}
