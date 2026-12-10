import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Mail01Icon,
  SentIcon,
  SparklesIcon,
  TextIcon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button, buttonClassName } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { APPLICATION_STATUS_LABEL } from '../../applications/data'
import {
  MESSAGE_TEMPLATES,
  fillTemplate,
  formatDayDivider,
  formatMessageTime,
  statusLabel,
  type ChatMessage,
  type Conversation,
} from '../data'

interface MessageThreadProps {
  conversation: Conversation
  className?: string
  onSend: (conversationId: string, body: string) => void
  onMarkUnread: (conversationId: string) => void
}

function ContactAvatar({ conversation, size = 'default' }: { conversation: Conversation; size?: 'sm' | 'default' }) {
  const isTeam = conversation.contact.kind === 'TEAM'
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative flex shrink-0 items-center justify-center rounded-full font-bold tracking-[0.02em] shadow-[var(--neu-shadow-raised-sm)]',
        size === 'sm' ? 'size-8 text-[10px]' : 'size-11 text-xs',
        isTeam
          ? 'bg-[var(--neu-surface)] text-[var(--muted-foreground)]'
          : 'bg-[var(--primary)] text-[var(--primary-foreground)]',
      )}
    >
      {conversation.contact.initials}
      {isTeam && (
        <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-raised-sm)]">
          <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} aria-hidden="true" className="size-2.5" />
        </span>
      )}
    </span>
  )
}

function DayDivider({ value }: { value: string }) {
  return (
    <div className="my-3 flex items-center gap-3 first:mt-0">
      <span aria-hidden="true" className="h-px flex-1 bg-[var(--border)]" />
      <span className="shrink-0 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
        {formatDayDivider(value)}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-[var(--border)]" />
    </div>
  )
}

function MessageBubble({
  message,
  conversation,
  showAvatar,
}: {
  message: ChatMessage
  conversation: Conversation
  showAvatar: boolean
}) {
  if (message.sender === 'SYSTEM') {
    return (
      <div className="my-3 flex justify-center">
        <span className="max-w-[90%] rounded-full bg-[var(--neu-surface-soft)] px-3 py-1 text-center text-[10.5px] font-medium leading-4 text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
          {message.body}
          <span className="ml-1.5 tabular-nums opacity-70">{formatMessageTime(message.sentAt)}</span>
        </span>
      </div>
    )
  }

  const mine = message.sender === 'ME'

  return (
    <div className={cn('flex min-w-0 items-start gap-2', mine && 'justify-end')}>
      {!mine &&
        (showAvatar ? (
          <ContactAvatar conversation={conversation} size="sm" />
        ) : (
          <span aria-hidden="true" className="size-8 shrink-0" />
        ))}

      <div className={cn('min-w-0 max-w-[min(32rem,82%)]', mine && 'flex flex-col items-end')}>
        {!mine && showAvatar && (
          <p className="mb-1 pl-0.5 text-[10.5px] font-semibold text-[var(--muted-foreground)]">
            {message.authorName}
          </p>
        )}

        <div
          className={cn(
            'min-w-0 rounded-[18px] px-3.5 py-2.5 text-[12.5px] leading-[1.55] [overflow-wrap:anywhere]',
            mine
              ? 'rounded-br-[6px] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-raised-sm)]'
              : 'rounded-bl-[6px] bg-[var(--neu-surface)] text-[var(--foreground)] shadow-[var(--neu-shadow-raised-sm)]',
          )}
        >
          <p className="whitespace-pre-line">{message.body}</p>
        </div>

        <p className={cn('mt-1 px-1 text-[9.5px] tabular-nums text-[var(--muted-foreground)]', mine && 'text-right')}>
          {mine ? 'You' : message.authorName.split(' ')[0]} · {formatMessageTime(message.sentAt)}
        </p>
      </div>
    </div>
  )
}

export function MessageThread({ conversation, className, onSend, onMarkUnread }: MessageThreadProps) {
  const { contact } = conversation
  const isTeam = contact.kind === 'TEAM'
  const [drafts, setDrafts] = React.useState<Record<string, string>>({})
  const [templatesOpen, setTemplatesOpen] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const draft = drafts[conversation.id] ?? ''

  React.useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [conversation.id, conversation.messages.length])

  function updateDraft(value: string) {
    setDrafts((current) => ({ ...current, [conversation.id]: value }))
  }

  function submit() {
    const trimmed = draft.trim()
    if (!trimmed) return
    onSend(conversation.id, trimmed)
    updateDraft('')
    textareaRef.current?.focus()
  }

  function applyTemplate(templateId: string) {
    const template = MESSAGE_TEMPLATES.find((entry) => entry.id === templateId)
    if (!template) return
    const filled = fillTemplate(template, contact)
    updateDraft(draft.trim() ? `${draft.trim()}\n\n${filled}` : filled)
    setTemplatesOpen(false)
    textareaRef.current?.focus()
  }

  return (
    <div className={cn('flex h-full min-h-0 flex-col', className)}>
      <header className="shrink-0 border-b border-[color:var(--border)] px-4 py-4 md:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <ContactAvatar conversation={conversation} />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h2 className="truncate text-[15px] font-bold leading-5 tracking-[-0.02em] text-[var(--foreground)]">
                {contact.name}
              </h2>
              <Badge variant={isTeam ? 'outline' : 'primary'} className="px-1.5 py-0 text-[9px] leading-4">
                {isTeam ? 'Team' : 'Candidate'}
              </Badge>
            </div>
            <p className="mt-0.5 truncate text-[11px] leading-4 text-[var(--muted-foreground)]">
              {contact.role}
              {isTeam ? ` · ${contact.email}` : ''}
            </p>
            <p className="mt-1 flex min-w-0 items-center gap-1 text-[10.5px] leading-3.5 text-[var(--muted-foreground)]">
              {isTeam ? (
                <>
                  <HugeiconsIcon icon={UserGroupIcon} strokeWidth={1.8} aria-hidden="true" className="size-3 shrink-0" />
                  <span className="truncate">{conversation.subject ?? 'Internal conversation'}</span>
                </>
              ) : (
                <>
                  <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={1.8} aria-hidden="true" className="size-3 shrink-0" />
                  <span className="truncate">{contact.jobTitle}</span>
                  <span aria-hidden="true" className="text-[var(--border)]">
                    /
                  </span>
                  <span className="shrink-0">{statusLabel(contact)}</span>
                </>
              )}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            aria-label="Mark conversation unread"
            title="Mark unread"
            onClick={() => onMarkUnread(conversation.id)}
          >
            <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-[3.5rem]">
          {isTeam ? (
            <Link to="/employer/settings" className={buttonClassName({ variant: 'ghost', size: 'sm', className: 'h-7 px-2 text-[10.5px]' })}>
              Team settings
              <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3" />
            </Link>
          ) : (
            <>
              {contact.applicationStatus && (
                <Badge variant="soft" className="px-2 py-0 text-[9.5px] leading-4">
                  {APPLICATION_STATUS_LABEL[contact.applicationStatus]}
                </Badge>
              )}
              <Badge variant={contact.aiScore != null && contact.aiScore >= 85 ? 'primary' : 'soft'} className="px-2 py-0 text-[9.5px] leading-4">
                <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} aria-hidden="true" />
                {contact.aiScore == null ? 'Not screened' : `${contact.aiScore} match`}
              </Badge>
              {contact.applicationId != null && contact.jobId != null && (
                <Link
                  to={`/employer/applications?job=${contact.jobId}&application=${contact.applicationId}`}
                  className={buttonClassName({ variant: 'ghost', size: 'sm', className: 'h-7 px-2 text-[10.5px]' })}
                >
                  View application
                  <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3" />
                </Link>
              )}
            </>
          )}
        </div>
      </header>

      <ScrollArea
        ref={scrollRef}
        className="min-h-0 flex-1 bg-[var(--neu-surface-soft)]/40 px-4 py-4 md:px-5"
        aria-label={`Conversation with ${contact.name}`}
        aria-live="polite"
        role="log"
        tabIndex={0}
      >
        {conversation.messages.map((message, index) => {
          const previous = index > 0 ? conversation.messages[index - 1] : null
          const showDay = !previous || formatDayDivider(previous.sentAt) !== formatDayDivider(message.sentAt)
          const showAvatar = !previous || showDay || previous.sender !== message.sender

          return (
            <React.Fragment key={message.id}>
              {showDay && <DayDivider value={message.sentAt} />}
              <MessageBubble
                message={message}
                conversation={conversation}
                showAvatar={showAvatar}
              />
            </React.Fragment>
          )
        })}
        {conversation.messages.length === 0 && (
          <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 text-center">
            <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.6} aria-hidden="true" className="size-8 text-[var(--muted-foreground)]" />
            <p className="text-xs font-semibold text-[var(--foreground)]">Start the conversation</p>
            <p className="max-w-[17rem] text-[11px] leading-4 text-[var(--muted-foreground)]">
              Send a note to {contact.name} and it will appear here.
            </p>
          </div>
        )}
      </ScrollArea>

      <form
        className="shrink-0 border-t border-[color:var(--border)] px-4 pb-4 pt-3 md:px-5"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
            Reply to {contact.name.split(' ')[0]}
          </p>
          <Popover open={templatesOpen} onOpenChange={setTemplatesOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 px-2 text-[10.5px] text-[var(--muted-foreground)]"
                />
              }
            >
              <HugeiconsIcon icon={TextIcon} strokeWidth={1.8} aria-hidden="true" className="size-3.5" />
              Templates
              <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} aria-hidden="true" className="size-3" />
            </PopoverTrigger>
            <PopoverContent side="top" align="start" className="w-[min(23rem,calc(100vw-2rem))] gap-1 p-1.5">
              <PopoverTitle className="px-2 pb-1 pt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                Quick replies
              </PopoverTitle>
              {MESSAGE_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => applyTemplate(template.id)}
                  className="w-full rounded-[var(--neu-radius-control)] px-2 py-2 text-left outline-hidden transition-colors hover:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-[color:var(--ring)]"
                >
                  <span className="block text-[11.5px] font-semibold text-[var(--foreground)]">
                    {template.label}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] leading-4 text-[var(--muted-foreground)]">
                    {template.description}
                  </span>
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>

        <Textarea
          ref={textareaRef}
          rows={2}
          value={draft}
          onChange={(event) => updateDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
          placeholder={`Message ${contact.name.split(' ')[0]}…`}
          aria-label={`Message ${contact.name}`}
          className="mt-2 min-h-[4.25rem] resize-none px-3 py-2.5 text-[12.5px] leading-5"
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="hidden text-[9.5px] leading-4 text-[var(--muted-foreground)] sm:block">
            Enter to send · Shift + Enter for a new line
          </p>
          <span aria-hidden="true" className="sm:hidden" />
          <Button type="submit" variant="primary" size="sm" disabled={!draft.trim()} className="shrink-0">
            <HugeiconsIcon icon={SentIcon} strokeWidth={1.9} aria-hidden="true" className="size-3.5" />
            Send
          </Button>
        </div>
      </form>
    </div>
  )
}
