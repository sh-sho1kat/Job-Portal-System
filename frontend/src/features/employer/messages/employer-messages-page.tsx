import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Cancel01Icon,
  InboxIcon,
  Message01Icon,
  MessageAdd01Icon,
  Search02Icon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button, buttonClassName } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import {
  MESSAGE_FILTER_LABEL,
  conversationSnippet,
  isUnread,
  type Conversation,
  type MessageFilter,
} from './data'
import {
  markConversationRead,
  markConversationUnread,
  sendMessage,
  startConversation,
  useEmployerMessages,
  useUnreadMessageCount,
} from './store'
import { ConversationRow } from './components/conversation-row'
import { MessageThread } from './components/message-thread'
import { NewMessageDialog } from './components/new-message-dialog'

const FILTER_ORDER: MessageFilter[] = ['ALL', 'UNREAD', 'CANDIDATES', 'TEAM']

/**
 * Employer messages inbox.
 *
 * Candidate and teammate conversations share one master-detail surface. The
 * store (not this page) owns unread counts, so the sidebar badge stays in sync
 * when a thread is opened or marked unread. Below xl the conversation opens in
 * a sheet instead of squeezing the list.
 */
export function EmployerMessagesPage() {
  const conversations = useEmployerMessages()
  const unreadTotal = useUnreadMessageCount()
  const [filter, setFilter] = React.useState<MessageFilter>('ALL')
  const [search, setSearch] = React.useState('')
  const [selectedId, setSelectedId] = React.useState(() => conversations[0]?.id ?? '')
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [composeOpen, setComposeOpen] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState('')
  const threadRef = React.useRef<HTMLDivElement>(null)

  const sorted = React.useMemo(
    () =>
      [...conversations].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [conversations],
  )

  const counts = React.useMemo(
    () => ({
      ALL: sorted.length,
      UNREAD: sorted.filter(isUnread).length,
      CANDIDATES: sorted.filter((conversation) => conversation.contact.kind === 'CANDIDATE').length,
      TEAM: sorted.filter((conversation) => conversation.contact.kind === 'TEAM').length,
    }),
    [sorted],
  )

  const filtered = React.useMemo(() => {
    const needle = search.trim().toLowerCase()

    return sorted.filter((conversation) => {
      if (filter === 'UNREAD' && !isUnread(conversation)) return false
      if (filter === 'CANDIDATES' && conversation.contact.kind !== 'CANDIDATE') return false
      if (filter === 'TEAM' && conversation.contact.kind !== 'TEAM') return false
      if (!needle) return true

      const haystack = [
        conversation.contact.name,
        conversation.contact.email,
        conversation.contact.role,
        conversation.contact.jobTitle,
        conversation.subject,
        conversationSnippet(conversation),
        ...conversation.messages.map((message) => message.body),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(needle)
    })
  }, [filter, search, sorted])

  const activeConversation =
    sorted.find((conversation) => conversation.id === selectedId) ?? sorted[0] ?? null
  const hasFilters = filter !== 'ALL' || search.trim().length > 0

  function clearFilters() {
    setFilter('ALL')
    setSearch('')
  }

  function selectConversation(conversation: Conversation) {
    setSelectedId(conversation.id)
    markConversationRead(conversation.id)

    if (!window.matchMedia('(min-width: 1280px)').matches) {
      setSheetOpen(true)
      return
    }

    const thread = threadRef.current
    if (thread && thread.getBoundingClientRect().top < 72) {
      thread.scrollIntoView({ block: 'start' })
    }
  }

  function handleSend(conversationId: string, body: string) {
    const target = conversations.find((conversation) => conversation.id === conversationId)
    sendMessage(conversationId, body)
    setAnnouncement(`Message sent${target ? ` to ${target.contact.name}` : ''}.`)
  }

  function handleMarkUnread(conversationId: string) {
    markConversationUnread(conversationId)
    setAnnouncement('Conversation marked unread.')
    if (!window.matchMedia('(min-width: 1280px)').matches) setSheetOpen(false)
  }

  function handleStart(contactId: string, body: string) {
    const existing = conversations.find((conversation) => conversation.contact.id === contactId)
    const id = startConversation(contactId, body)
    setFilter('ALL')
    setSearch('')
    setSelectedId(id)
    markConversationRead(id)
    setAnnouncement(existing ? `Message sent to ${existing.contact.name}.` : 'Conversation started.')
    if (!window.matchMedia('(min-width: 1280px)').matches) setSheetOpen(true)
  }

  const filterOptions = FILTER_ORDER.map((value) => ({
    value,
    label: MESSAGE_FILTER_LABEL[value],
    count: counts[value],
  }))

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--neu-accent-ink)]">
              Hiring inbox
            </p>
            <Badge variant={unreadTotal > 0 ? 'primary' : 'success'}>
              {unreadTotal > 0
                ? `${unreadTotal} unread message${unreadTotal === 1 ? '' : 's'}`
                : 'All caught up'}
            </Badge>
          </div>

          <h1 className="mt-1.5 text-[28px] font-bold leading-tight tracking-[-0.035em] text-[var(--foreground)] md:text-[34px]">
            Messages
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
            Candidate replies, interview coordination, and internal notes — together in one place.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-[var(--muted-foreground)]">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
              {counts.ALL} conversations
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-1 rounded-full bg-[var(--muted-foreground)]/40" aria-hidden="true" />
              {counts.CANDIDATES} candidate threads
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-1 rounded-full bg-[var(--muted-foreground)]/40" aria-hidden="true" />
              {counts.TEAM} team channel{counts.TEAM === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/employer/applications" className={buttonClassName({ variant: 'soft' })}>
            <HugeiconsIcon icon={UserMultipleIcon} strokeWidth={1.8} aria-hidden="true" />
            Applications
          </Link>
          <Button variant="primary" onClick={() => setComposeOpen(true)}>
            <HugeiconsIcon icon={MessageAdd01Icon} strokeWidth={1.8} aria-hidden="true" />
            New message
          </Button>
        </div>
      </header>

      <div
        className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filter conversations"
      >
        {filterOptions.map((option) => (
          <FilterChip
            key={option.value}
            label={option.label}
            count={option.count}
            active={filter === option.value}
            onClick={() => setFilter(option.value)}
          />
        ))}
      </div>

      <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(20rem,0.72fr)_minmax(0,1.28fr)]">
        <Card
          variant="raised"
          className="gap-0 overflow-hidden py-0 xl:sticky xl:top-20 xl:h-[calc(100dvh-19rem)] xl:min-h-[32rem] xl:max-h-[calc(100dvh-6rem)]"
        >
          <CardHeader className="px-4 pb-3 pt-4 md:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <CardTitle className="flex items-center gap-1.5">
                  <HugeiconsIcon icon={InboxIcon} strokeWidth={1.8} aria-hidden="true" className="size-4 text-[var(--neu-accent-ink)]" />
                  Inbox
                </CardTitle>
                <CardDescription className="mt-0.5 text-[11.5px]">
                  {filtered.length === sorted.length
                    ? `${sorted.length} conversations`
                    : `${filtered.length} of ${sorted.length} conversations`}
                </CardDescription>
              </div>
              <Badge variant={unreadTotal > 0 ? 'primary' : 'soft'} className="shrink-0">
                {unreadTotal} unread
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="px-4 pb-3 md:px-5">
            <div className="relative">
              <HugeiconsIcon
                icon={Search02Icon}
                strokeWidth={1.7}
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search people, roles, or messages"
                aria-label="Search conversations"
                className="h-9 ps-9 pe-9 text-[12px] [&::-webkit-search-cancel-button]:hidden"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-[var(--neu-radius-small)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--neu-surface-low)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--ring)]"
                >
                  <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </CardContent>

          <ScrollArea
            className="min-h-0 flex-1 xl:max-h-[calc(100dvh-20rem)]"
            aria-label="Conversation results"
            tabIndex={0}
          >
            {filtered.length > 0 ? (
              <ul className="flex flex-col">
                {filtered.map((conversation) => (
                  <li key={conversation.id}>
                    <ConversationRow
                      conversation={conversation}
                      active={activeConversation?.id === conversation.id}
                      onSelect={() => selectConversation(conversation)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
                  <HugeiconsIcon icon={Message01Icon} strokeWidth={1.5} aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">No conversation in view</p>
                  <p className="mt-1 max-w-xs text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                    Try a different filter, or clear the search to bring the full inbox back.
                  </p>
                </div>
                <Button variant="soft" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              </div>
            )}
          </ScrollArea>

          <CardFooter className="border-t border-[color:var(--border)] px-4 py-3 md:px-5">
            <span className="text-[10.5px] font-medium text-[var(--muted-foreground)]">
              Showing {filtered.length} of {sorted.length}
            </span>
            {hasFilters ? (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="ms-auto h-7 px-2 text-[10.5px]">
                Clear filters
              </Button>
            ) : (
              <span className="ms-auto text-[10.5px] text-[var(--muted-foreground)]">
                Newest reply first
              </span>
            )}
          </CardFooter>
        </Card>

        <div ref={threadRef} className="hidden min-w-0 xl:block">
          <Card
            variant="raised"
            className="h-[calc(100dvh-19rem)] min-h-[32rem] gap-0 overflow-hidden py-0 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)]"
          >
            {activeConversation ? (
              <MessageThread
                conversation={activeConversation}
                onSend={handleSend}
                onMarkUnread={handleMarkUnread}
              />
            ) : (
              <EmptyThread onNew={() => setComposeOpen(true)} />
            )}
          </Card>
        </div>
      </div>

      <p className="mt-5 flex flex-wrap items-center gap-1.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
        <span className="size-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
        Messages are seeded. Sending, unread counts, and new threads update locally until the
        conversation API is wired.
      </p>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-[min(34rem,calc(100vw-1rem))] gap-0 overflow-hidden p-0 pt-14"
        >
          <SheetTitle className="sr-only">
            {activeConversation ? `Conversation with ${activeConversation.contact.name}` : 'Conversation'}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Read and reply to the selected employer message thread.
          </SheetDescription>
          {activeConversation ? (
            <MessageThread
              conversation={activeConversation}
              className="min-h-0 flex-1"
              onSend={handleSend}
              onMarkUnread={handleMarkUnread}
            />
          ) : (
            <EmptyThread onNew={() => setComposeOpen(true)} embedded />
          )}
        </SheetContent>
      </Sheet>

      <NewMessageDialog
        open={composeOpen}
        onOpenChange={setComposeOpen}
        onStart={handleStart}
      />
    </div>
  )
}

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-semibold outline-hidden transition-[background-color,color,box-shadow] duration-[var(--neu-duration)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none',
        active
          ? 'border-transparent bg-[var(--primary)] [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)]'
          : 'border-[color:var(--border)] bg-[var(--neu-surface)] text-[var(--foreground)] shadow-[var(--neu-shadow-raised-sm)] hover:bg-[var(--neu-surface-soft)] hover:shadow-[var(--neu-shadow-hover)]',
      )}
    >
      {label}
      <span
        className={cn(
          'rounded-full px-1.5 py-0.5 text-[9.5px] font-bold leading-none tabular-nums',
          active
            ? 'bg-[var(--primary-foreground)]/16 text-[var(--primary-foreground)]'
            : 'bg-[var(--neu-surface-low)] text-[var(--muted-foreground)]',
        )}
      >
        {count}
      </span>
    </button>
  )
}

function EmptyThread({ onNew, embedded = false }: { onNew: () => void; embedded?: boolean }) {
  return (
    <div
      className={cn(
        'flex h-full min-h-72 flex-col items-center justify-center gap-3 px-6 py-10 text-center',
        embedded && 'min-h-0',
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
        <HugeiconsIcon icon={Message01Icon} strokeWidth={1.5} aria-hidden="true" className="size-5" />
      </span>
      <div>
        <p className="text-sm font-semibold text-[var(--foreground)]">No conversation selected</p>
        <p className="mt-1 max-w-xs text-[11.5px] leading-5 text-[var(--muted-foreground)]">
          Pick a thread from the inbox, or start a new one with a candidate or teammate.
        </p>
      </div>
      <Button variant="soft" size="sm" onClick={onNew}>
        <HugeiconsIcon icon={MessageAdd01Icon} strokeWidth={1.8} aria-hidden="true" />
        New message
      </Button>
    </div>
  )
}
