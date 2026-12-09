import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Briefcase01Icon,
  Cancel01Icon,
  Search02Icon,
  SparklesIcon,
  StarIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { Link, useSearchParams } from 'react-router-dom'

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
import { Select, SelectItem } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { ApplicationNote, ApplicationStatus, EmployerApplication } from './data'
import {
  APPLICATIONS,
  APPLICATION_STATUS_LABEL,
  DEMO_NOW,
  JOB_OPTIONS,
  REVIEWER,
  STATUS_ORDER,
  fullName,
} from './data'
import { ApplicationDetail } from './components/application-detail'
import { ApplicationRow } from './components/application-row'

type StatusFilter = 'ALL' | ApplicationStatus
type SortOption = 'newest' | 'oldest' | 'score' | 'name'

const SORT_LABEL: Record<SortOption, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  score: 'Strongest match',
  name: 'Name A–Z',
}

const ALL_STATUS_COUNTS: Record<ApplicationStatus, number> = {
  PENDING: 0,
  REVIEWING: 0,
  SHORTLISTED: 0,
  INTERVIEW_SCHEDULED: 0,
  HIRED: 0,
  REJECTED: 0,
  WITHDRAWN: 0,
}

/**
 * Employer applications inbox.
 *
 * The split view is the working surface: filter the left rail, read the whole
 * candidate on the right, and move the application forward without losing the
 * queue. Below xl the detail opens in a sheet so the list keeps the viewport.
 */
export function EmployerApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [applications, setApplications] = React.useState<EmployerApplication[]>(APPLICATIONS)
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL')
  const [jobFilter, setJobFilter] = React.useState(() => {
    const requested = searchParams.get('job')
    return requested && JOB_OPTIONS.some((job) => String(job.id) === requested)
      ? requested
      : 'ALL'
  })
  const [starredOnly, setStarredOnly] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const [sort, setSort] = React.useState<SortOption>('newest')
  const [selectedId, setSelectedId] = React.useState<number>(() => {
    const requested = Number(searchParams.get('application'))
    return Number.isFinite(requested) && APPLICATIONS.some((application) => application.id === requested)
      ? requested
      : (APPLICATIONS[0]?.id ?? 0)
  })
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState('')
  const detailRef = React.useRef<HTMLDivElement>(null)

  /**
   * The job ledger hands off with `?job=<id>`, and the screening desk can open
   * a specific application with `?application=<id>`. The initializers above
   * apply both on mount; remove them afterwards so clearing filters does not
   * silently come back on refresh.
   */
  React.useEffect(() => {
    if (!searchParams.has('job') && !searchParams.has('application')) return

    const next = new URLSearchParams(searchParams)
    next.delete('job')
    next.delete('application')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const statusCounts = React.useMemo(() => {
    const next = { ...ALL_STATUS_COUNTS }
    for (const application of applications) next[application.status] += 1
    return next
  }, [applications])

  const filtered = React.useMemo(() => {
    const needle = search.trim().toLowerCase()

    return applications
      .filter((application) => {
        if (statusFilter !== 'ALL' && application.status !== statusFilter) return false
        if (jobFilter !== 'ALL' && String(application.job.id) !== jobFilter) return false
        if (starredOnly && !application.isStarred) return false
        if (!needle) return true

        const haystack = [
          fullName(application.candidate),
          application.candidate.email,
          application.job.title,
          application.resume.personalInfo.headline,
        ]
          .join(' ')
          .toLowerCase()

        return haystack.includes(needle)
      })
      .sort((a, b) => {
        if (sort === 'oldest') {
          return new Date(a.appliedAt).getTime() - new Date(b.appliedAt).getTime()
        }
        if (sort === 'name') {
          return fullName(a.candidate).localeCompare(fullName(b.candidate))
        }
        if (sort === 'score') {
          const aScore = a.screening.aiScore
          const bScore = b.screening.aiScore
          if (aScore === null && bScore === null) {
            return new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()
          }
          if (aScore === null) return 1
          if (bScore === null) return -1
          return bScore - aScore
        }
        return new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()
      })
  }, [applications, jobFilter, search, sort, starredOnly, statusFilter])

  const activeApplication =
    filtered.find((application) => application.id === selectedId) ?? filtered[0] ?? null

  const hasFilters =
    statusFilter !== 'ALL' || jobFilter !== 'ALL' || starredOnly || search.trim().length > 0

  function clearFilters() {
    setStatusFilter('ALL')
    setJobFilter('ALL')
    setStarredOnly(false)
    setSearch('')
  }

  function selectApplication(application: EmployerApplication) {
    setSelectedId(application.id)

    if (!window.matchMedia('(min-width: 1280px)').matches) {
      setSheetOpen(true)
      return
    }

    const detail = detailRef.current
    if (detail && detail.getBoundingClientRect().top < 72) {
      detail.scrollIntoView({ block: 'start' })
    }
  }

  function updateStatus(applicationId: number, status: ApplicationStatus) {
    const target = applications.find((application) => application.id === applicationId)
    if (!target) return

    setApplications((current) =>
      current.map((application) =>
        application.id === applicationId
          ? { ...application, status, updatedAt: DEMO_NOW }
          : application,
      ),
    )
    setAnnouncement(`${fullName(target.candidate)} moved to ${APPLICATION_STATUS_LABEL[status]}.`)
  }

  function toggleStar(applicationId: number) {
    const target = applications.find((application) => application.id === applicationId)
    if (!target) return

    setApplications((current) =>
      current.map((application) =>
        application.id === applicationId
          ? { ...application, isStarred: !application.isStarred }
          : application,
      ),
    )
    setAnnouncement(
      target.isStarred
        ? `Star removed from ${fullName(target.candidate)}.`
        : `${fullName(target.candidate)} starred.`,
    )
  }

  function addNote(applicationId: number, content: string) {
    const note: ApplicationNote = {
      id: Date.now(),
      addedByUserId: REVIEWER.id,
      content,
      createdAt: DEMO_NOW,
    }

    setApplications((current) =>
      current.map((application) =>
        application.id === applicationId
          ? { ...application, notes: [...application.notes, note] }
          : application,
      ),
    )
    setAnnouncement('Private note added.')
  }

  function deleteNote(applicationId: number, noteId: number) {
    setApplications((current) =>
      current.map((application) =>
        application.id === applicationId
          ? { ...application, notes: application.notes.filter((note) => note.id !== noteId) }
          : application,
      ),
    )
    setAnnouncement('Private note deleted.')
  }

  const statusOptions = [
    { value: 'ALL' as const, label: 'All', count: applications.length },
    ...STATUS_ORDER.map((status) => ({
      value: status,
      label: APPLICATION_STATUS_LABEL[status],
      count: statusCounts[status],
    })),
  ]

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--neu-accent-ink)]">
              Hiring desk
            </p>
            <Badge variant={statusCounts.PENDING > 0 ? 'primary' : 'success'}>
              {statusCounts.PENDING > 0
                ? `${statusCounts.PENDING} need a first look`
                : 'Inbox clear'}
            </Badge>
          </div>

          <h1 className="mt-2 text-[30px] font-bold leading-tight tracking-[-0.04em] text-[var(--foreground)] md:text-[36px]">
            Applications
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
            Read the candidate, not just the row. Triage the inbox, move the pipeline forward, and
            keep every private note in one place.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{applications.length}</strong>{' '}
              applications
            </span>
            <span className="size-1 rounded-full bg-[var(--muted-foreground)]/40" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{statusCounts.REVIEWING}</strong>{' '}
              in review
            </span>
            <span className="size-1 rounded-full bg-[var(--muted-foreground)]/40" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">
                {statusCounts.INTERVIEW_SCHEDULED}
              </strong>{' '}
              interviewing
            </span>
            <span className="size-1 rounded-full bg-[var(--muted-foreground)]/40" aria-hidden="true" />
            <span>Across {JOB_OPTIONS.length} roles</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/employer/jobs" className={buttonClassName({ variant: 'soft' })}>
            <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={1.8} aria-hidden="true" />
            Job postings
          </Link>
          <Link to="/employer/ai-screening" className={buttonClassName({ variant: 'ghost' })}>
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.8} aria-hidden="true" />
            AI screening
          </Link>
        </div>
      </header>

      <div
        className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filter applications by status"
      >
        {statusOptions.map((option) => (
          <FilterChip
            key={option.value}
            label={option.label}
            count={option.count}
            active={statusFilter === option.value}
            onClick={() => setStatusFilter(option.value)}
          />
        ))}
      </div>

      <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(21rem,0.72fr)_minmax(0,1.28fr)]">
        <Card
          variant="raised"
          className="gap-0 overflow-hidden py-0 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)]"
        >
          <CardHeader className="px-4 pb-3 pt-4 md:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <CardTitle>Candidate inbox</CardTitle>
                <CardDescription className="mt-0.5 text-[11.5px]">
                  {filtered.length === applications.length
                    ? `${applications.length} applications`
                    : `${filtered.length} of ${applications.length} applications`}
                </CardDescription>
              </div>
              <Badge variant="soft" className="shrink-0">
                {filtered.length}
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
                placeholder="Search name, email, or role"
                aria-label="Search applications"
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

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Select
                value={jobFilter}
                onChange={(event) => setJobFilter(event.target.value)}
                aria-label="Filter by role"
                className="h-9 min-w-[10rem] flex-1 text-[12px]"
              >
                <SelectItem value="ALL">All roles</SelectItem>
                {JOB_OPTIONS.map((job) => (
                  <SelectItem key={job.id} value={String(job.id)}>
                    {job.title}
                  </SelectItem>
                ))}
              </Select>

              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                aria-label="Sort applications"
                className="h-9 min-w-[8.5rem] flex-1 text-[12px]"
              >
                {(Object.keys(SORT_LABEL) as SortOption[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {SORT_LABEL[value]}
                  </SelectItem>
                ))}
              </Select>

              <Button
                variant="soft"
                size="sm"
                aria-pressed={starredOnly}
                onClick={() => setStarredOnly((current) => !current)}
                className={cn(
                  'h-9 shrink-0 px-2.5',
                  starredOnly &&
                    'text-[var(--primary)] shadow-[var(--neu-shadow-inset)]',
                )}
              >
                <HugeiconsIcon
                  icon={StarIcon}
                  strokeWidth={starredOnly ? 2.2 : 1.8}
                  aria-hidden="true"
                />
                Starred
              </Button>
            </div>
          </CardContent>

          <ScrollArea
            className="min-h-0 flex-1 xl:max-h-[calc(100dvh-20rem)]"
            aria-label="Application results"
            tabIndex={0}
          >
            {filtered.length > 0 ? (
              <ul className="flex flex-col">
                {filtered.map((application) => (
                  <li key={application.id}>
                    <ApplicationRow
                      application={application}
                      active={activeApplication?.id === application.id}
                      onSelect={selectApplication}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
                  <HugeiconsIcon icon={UserMultipleIcon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                  No candidates match
                </p>
                <p className="mt-1 max-w-[18rem] text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                  Try a different status or role, or clear the search to bring the full inbox back.
                </p>
                <Button variant="soft" size="sm" onClick={clearFilters} className="mt-3">
                  Clear filters
                </Button>
              </div>
            )}
          </ScrollArea>

          <CardFooter className="border-t border-[color:var(--border)] px-4 py-3 md:px-5">
            <span className="text-[10.5px] font-medium text-[var(--muted-foreground)]">
              Showing {filtered.length} of {applications.length}
            </span>
            {hasFilters ? (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="ms-auto h-7 px-2 text-[10.5px]">
                Clear filters
              </Button>
            ) : (
              <span className="ms-auto text-[10.5px] text-[var(--muted-foreground)]">
                {SORT_LABEL[sort]}
              </span>
            )}
          </CardFooter>
        </Card>

        <div ref={detailRef} className="hidden scroll-mt-24 xl:block">
          {activeApplication ? (
            <Card variant="raised" className="gap-0 overflow-hidden py-0">
              <ApplicationDetail
                key={activeApplication.id}
                application={activeApplication}
                onStatusChange={updateStatus}
                onToggleStar={toggleStar}
                onAddNote={addNote}
                onDeleteNote={deleteNote}
              />
            </Card>
          ) : (
            <EmptyDetail onClear={clearFilters} />
          )}
        </div>
      </div>

      <p className="mt-5 flex flex-wrap items-center gap-1.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
        <span className="size-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
        Inbox data is seeded. Status moves, stars, and private notes update locally until the company
        application API is wired.
      </p>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          id="employer-application-sheet"
          tabIndex={-1}
          initialFocus={() => document.getElementById('employer-application-sheet')}
          className="w-[min(34rem,calc(100vw-1rem))] gap-0 p-0 pt-14"
        >
          <SheetTitle className="sr-only">Application details</SheetTitle>
          <SheetDescription className="sr-only">
            Review the candidate’s application, resume, and private notes, then move the application
            through the pipeline.
          </SheetDescription>
          {activeApplication ? (
            <ApplicationDetail
              key={activeApplication.id}
              application={activeApplication}
              onStatusChange={updateStatus}
              onToggleStar={toggleStar}
              onAddNote={addNote}
              onDeleteNote={deleteNote}
            />
          ) : (
            <div className="px-6 py-8">
              <EmptyDetail onClear={clearFilters} embedded />
            </div>
          )}
        </SheetContent>
      </Sheet>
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

function EmptyDetail({ onClear, embedded = false }: { onClear: () => void; embedded?: boolean }) {
  return (
    <Card
      variant="raised"
      className={cn(
        'flex min-h-72 flex-col items-center justify-center gap-3 px-6 py-10 text-center',
        embedded && 'border-0 bg-transparent shadow-none [background-image:none]',
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
        <HugeiconsIcon icon={UserMultipleIcon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-semibold text-[var(--foreground)]">No candidate in view</p>
        <p className="mt-1 max-w-xs text-[11.5px] leading-5 text-[var(--muted-foreground)]">
          The current filters don’t return an application. Clear them to reopen the inbox.
        </p>
      </div>
      <Button variant="soft" size="sm" onClick={onClear}>
        Clear filters
      </Button>
    </Card>
  )
}
