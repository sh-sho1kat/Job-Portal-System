import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Search02Icon,
  TaskAddIcon,
} from '@hugeicons/core-free-icons'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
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
import { Select, SelectItem } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { EmployerJob, JobStatus } from './data'
import {
  EMPLOYMENT_TYPE_LABEL,
  EXPERIENCE_LEVEL_LABEL,
  JOB_STATUS_LABEL,
  SEEDED_STATUSES,
  SORT_OPTIONS,
  WORK_MODE_LABEL,
  formatInteger,
  jobLocation,
  sortJobs,
  statusCounts,
  totalApplications,
  totalViews,
} from './data'
import {
  closeEmployerJob,
  deleteEmployerJob,
  publishEmployerJob,
  useEmployerJobs,
  type CreatedJobRouteState,
} from './store'
import { JobDetail } from './components/job-detail'
import { JobRow } from './components/job-row'

type StatusFilter = 'ALL' | JobStatus
type PendingAction = { kind: 'close' | 'delete'; job: EmployerJob }

const CLAY_PRIMARY =
  'border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]'

/**
 * Employer job ledger.
 *
 * The list is the management surface: publish drafts, close live searches, and
 * open a posting for the full brief. The backend owns lifecycle rules, so this
 * page only offers the two owner-side transitions (`DRAFT → ACTIVE` and
 * `ACTIVE → CLOSED`) plus soft delete. Suspended, rejected, filled, and expired
 * postings stay visible with their recorded outcome.
 */
export function EmployerJobsPage() {
  const jobs = useEmployerJobs()
  const location = useLocation()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL')
  const [search, setSearch] = React.useState('')
  const [sort, setSort] = React.useState<(typeof SORT_OPTIONS)[number]['value']>('status')
  const [selectedId, setSelectedId] = React.useState<number | null>(null)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [pendingAction, setPendingAction] = React.useState<PendingAction | null>(null)
  const [announcement, setAnnouncement] = React.useState('')

  const routeState = location.state as CreatedJobRouteState | null
  const createdJob = routeState?.createdJobId
    ? jobs.find((job) => job.id === routeState.createdJobId) ?? null
    : null

  const counts = React.useMemo(() => statusCounts(jobs), [jobs])
  const applicants = totalApplications(jobs)
  const views = totalViews(jobs)

  const filtered = React.useMemo(() => {
    const needle = search.trim().toLowerCase()

    const matches = jobs.filter((job) => {
      if (statusFilter !== 'ALL' && job.status !== statusFilter) return false
      if (!needle) return true

      const haystack = [
        job.title,
        jobLocation(job),
        EMPLOYMENT_TYPE_LABEL[job.employmentType],
        EXPERIENCE_LEVEL_LABEL[job.experienceLevel],
        WORK_MODE_LABEL[job.workMode],
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(needle)
    })

    return sortJobs(matches, sort)
  }, [jobs, search, sort, statusFilter])

  const selectedJob = jobs.find((job) => job.id === selectedId) ?? null
  const hasFilters = statusFilter !== 'ALL' || search.trim().length > 0

  const statusOptions = [
    { value: 'ALL' as const, label: 'All', count: jobs.length },
    ...SEEDED_STATUSES.map((status) => ({
      value: status,
      label: JOB_STATUS_LABEL[status],
      count: counts[status],
    })),
  ]

  function clearFilters() {
    setStatusFilter('ALL')
    setSearch('')
  }

  function openJob(job: EmployerJob) {
    setSelectedId(job.id)
    setSheetOpen(true)
  }

  function publishJob(job: EmployerJob) {
    publishEmployerJob(job.id)
    setAnnouncement(`${job.title} published to the public job board.`)
  }

  function requestClose(job: EmployerJob) {
    setPendingAction({ kind: 'close', job })
  }

  function requestDelete(job: EmployerJob) {
    setPendingAction({ kind: 'delete', job })
  }

  function runPendingAction() {
    if (!pendingAction) return
    const { kind, job } = pendingAction

    if (kind === 'delete') {
      deleteEmployerJob(job.id)
      if (selectedId === job.id) {
        setSelectedId(null)
        setSheetOpen(false)
      }
      setAnnouncement(`${job.title} deleted from the workspace.`)
    } else {
      closeEmployerJob(job.id)
      setAnnouncement(`${job.title} closed to new applications.`)
    }

    setPendingAction(null)
  }

  function dismissCreatedNotice() {
    navigate(location.pathname, { replace: true, state: null })
  }

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--neu-accent-ink)]">
              Hiring desk
            </p>
            <Badge variant={counts.ACTIVE > 0 ? 'success' : 'soft'}>
              {counts.ACTIVE > 0
                ? `${counts.ACTIVE} live ${counts.ACTIVE === 1 ? 'role' : 'roles'}`
                : 'No live roles'}
            </Badge>
          </div>

          <h1 className="mt-2 text-[30px] font-bold leading-tight tracking-[-0.04em] text-[var(--foreground)] md:text-[36px]">
            All jobs
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
            Keep every posting in view — publish the next draft, close a search, and see the
            applications each role is collecting.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{jobs.length}</strong>{' '}
              postings
            </span>
            <MetaDot />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{counts.ACTIVE}</strong>{' '}
              live
            </span>
            <MetaDot />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{counts.DRAFT}</strong>{' '}
              drafts
            </span>
            <MetaDot />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">
                {formatInteger(applicants)}
              </strong>{' '}
              applicants
            </span>
            <MetaDot />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">
                {formatInteger(views)}
              </strong>{' '}
              views
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:shrink-0 xl:flex-nowrap">
          <Link
            to="/employer/jobs/new"
            className={buttonClassName({ variant: 'primary', className: CLAY_PRIMARY })}
          >
            <HugeiconsIcon icon={TaskAddIcon} strokeWidth={1.8} aria-hidden="true" />
            Post a job
          </Link>
          <Link to="/jobs" className={buttonClassName({ variant: 'soft' })}>
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} aria-hidden="true" />
            Public job board
          </Link>
        </div>
      </header>

      {createdJob ? (
        <div
          role="status"
          className="mt-5 flex flex-col gap-3 rounded-[var(--neu-radius-surface)] border border-[color:var(--success)]/25 bg-[color:var(--success)]/8 px-4 py-3 sm:flex-row sm:items-center"
        >
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-[color:var(--success)]/15 text-[var(--neu-success-text)]"
          >
            <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={2} className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-[var(--foreground)]">
              {createdJob.status === 'DRAFT'
                ? `“${createdJob.title}” saved as a draft.`
                : createdJob.status === 'ACTIVE'
                  ? `“${createdJob.title}” is live on the job board.`
                  : `“${createdJob.title}” is now ${JOB_STATUS_LABEL[createdJob.status].toLowerCase()}.`}
            </p>
            <p className="mt-0.5 text-[11px] leading-4 text-[var(--muted-foreground)]">
              {createdJob.status === 'DRAFT'
                ? 'Publish it from the ledger when the brief is ready.'
                : createdJob.status === 'ACTIVE'
                  ? 'Candidates can now find and apply to this role.'
                  : 'You can review the posting and its history from the ledger.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="soft" size="sm" onClick={() => openJob(createdJob)}>
              View posting
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-[11px]"
              onClick={dismissCreatedNotice}
            >
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      <div
        className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filter jobs by status"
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

      <Card variant="raised" className="mt-4 gap-0 overflow-hidden py-0">
        <CardHeader className="px-4 pb-3 pt-4 md:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <CardTitle>Posting ledger</CardTitle>
              <CardDescription className="mt-0.5 text-[11.5px]">
                {filtered.length === jobs.length
                  ? `${jobs.length} postings`
                  : `${filtered.length} of ${jobs.length} postings`}
              </CardDescription>
            </div>
            <Badge variant="soft" className="shrink-0">
              {filtered.length}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="px-4 pb-4 md:px-5">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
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
                placeholder="Search title, location, or work mode"
                aria-label="Search job postings"
                className="h-9 ps-9 pe-9 text-[12px] [&::-webkit-search-cancel-button]:hidden"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-[var(--neu-radius-small)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--neu-surface-low)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--ring)]"
                >
                  <HugeiconsIcon
                    icon={Cancel01Icon}
                    strokeWidth={1.8}
                    className="size-3.5"
                    aria-hidden="true"
                  />
                </button>
              ) : null}
            </div>

            <Select
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as (typeof SORT_OPTIONS)[number]['value'])
              }
              aria-label="Sort job postings"
              className="h-9 w-full text-[12px] lg:w-[11rem]"
            >
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>

            {hasFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-9 shrink-0 px-2.5 text-[11px]"
              >
                Clear filters
              </Button>
            ) : null}
          </div>
        </CardContent>

        {filtered.length > 0 ? (
          <ul aria-label="Job postings">
            {filtered.map((job) => (
              <JobRow
                key={job.id}
                job={job}
                onOpen={openJob}
                onPublish={publishJob}
                onRequestClose={requestClose}
              />
            ))}
          </ul>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center border-t border-[color:var(--border)] px-5 py-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
              <HugeiconsIcon
                icon={Briefcase01Icon}
                strokeWidth={1.5}
                className="size-5"
                aria-hidden="true"
              />
            </span>
            <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
              {jobs.length === 0 ? 'No postings yet' : 'No postings match'}
            </p>
            <p className="mt-1 max-w-[20rem] text-[11.5px] leading-5 text-[var(--muted-foreground)]">
              {jobs.length === 0
                ? 'Create the first role to start collecting applications.'
                : 'Try another status or search, or clear the filters to bring the full ledger back.'}
            </p>
            {jobs.length === 0 ? (
              <Link
                to="/employer/jobs/new"
                className={buttonClassName({
                  variant: 'primary',
                  size: 'sm',
                  className: `mt-3 ${CLAY_PRIMARY}`,
                })}
              >
                <HugeiconsIcon icon={TaskAddIcon} strokeWidth={1.8} aria-hidden="true" />
                Post a job
              </Link>
            ) : (
              <Button variant="soft" size="sm" onClick={clearFilters} className="mt-3">
                Clear filters
              </Button>
            )}
          </div>
        )}

        <CardFooter className="border-t border-[color:var(--border)] px-4 py-3 md:px-5">
          <span className="text-[10.5px] font-medium text-[var(--muted-foreground)]">
            Showing {filtered.length} of {jobs.length}
          </span>
          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="ms-auto h-7 px-2 text-[10.5px]"
            >
              Clear filters
            </Button>
          ) : (
            <span className="ms-auto text-[10.5px] text-[var(--muted-foreground)]">
              {SORT_OPTIONS.find((option) => option.value === sort)?.label}
            </span>
          )}
        </CardFooter>
      </Card>

      <p className="mt-5 flex flex-wrap items-center gap-1.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
        <span className="size-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
        Posting data is seeded. New roles and lifecycle actions update locally until the
        owner-scoped job endpoints are wired.
      </p>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          id="employer-job-sheet"
          tabIndex={-1}
          initialFocus={() => document.getElementById('employer-job-sheet')}
          className="w-[min(38rem,calc(100vw-1rem))] gap-0 p-0 pt-14"
        >
          <SheetTitle className="sr-only">
            {selectedJob ? selectedJob.title : 'Job posting details'}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Review the posting brief, lifecycle state, and application activity, then manage the
            posting.
          </SheetDescription>
          {selectedJob ? (
            <JobDetail
              key={selectedJob.id}
              job={selectedJob}
              onPublish={publishJob}
              onRequestClose={requestClose}
              onRequestDelete={requestDelete}
            />
          ) : null}
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>
            {pendingAction?.kind === 'delete'
              ? `Delete “${pendingAction.job.title}”?`
              : `Close “${pendingAction?.job.title ?? 'this posting'}”?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {pendingAction?.kind === 'delete'
              ? 'This soft-deletes the posting from your workspace and the public job board. Applications already received stay in the inbox.'
              : 'Closing stops new applications and removes the posting from the public job board. Existing applications stay in the inbox, and the posting remains in this ledger.'}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel render={<Button variant="soft" />}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              render={
                <Button
                  variant={pendingAction?.kind === 'delete' ? 'destructive' : 'primary'}
                  className={pendingAction?.kind === 'close' ? CLAY_PRIMARY : undefined}
                />
              }
              onClick={runPendingAction}
            >
              {pendingAction?.kind === 'delete' ? 'Delete posting' : 'Close posting'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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

function MetaDot() {
  return <span className="size-1 rounded-full bg-[var(--muted-foreground)]/40" aria-hidden="true" />
}
