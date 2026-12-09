import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AiBrain01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  RefreshIcon,
  Search02Icon,
  SlidersHorizontalIcon,
  SparklesIcon,
  Target02Icon,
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
import { Select, SelectItem } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { EmployerApplication } from '../applications/data'
import { APPLICATIONS, AI_SHORTLIST_STATUS_LABEL } from '../applications/data'
import type { EmployerJob } from '../jobs/data'
import { useEmployerJobs } from '../jobs/store'
import { RubricDialog } from './components/rubric-dialog'
import { ScreeningDetail } from './components/screening-detail'
import { ScreeningRow } from './components/screening-row'
import { STATUS_BAR_CLASS } from './components/status-styles'
import type {
  ScreeningFilter,
  ScreeningRecord,
  ScreeningReviewDecision,
  ScreeningRubric,
  ScreeningSignals,
  ScreeningSort,
} from './data'
import {
  DEMO_NOW,
  SCREENING_DIMENSIONS,
  SCREENING_DIMENSION_LABEL,
  SCREENING_FILTER_LABEL,
  SCREENING_REVIEW_DECISION_LABEL,
  SCREENING_RUBRICS,
  SCREENING_SORT_LABEL,
  SEED_SCREENING_RUN_AT,
  applicationName,
  buildInitialScreeningRecords,
  cloneRubric,
  countScreeningStatuses,
  createScreeningRecord,
  needsHumanCall,
  statusRank,
} from './data'

type ScreeningEntry = {
  application: EmployerApplication
  record: ScreeningRecord
}

const STATUS_ORDER = [
  'AUTO_SHORTLISTED',
  'REVIEW_RECOMMENDED',
  'PENDING_REVIEW',
  'LOW_MATCH',
  'NOT_SCREENED',
] as const

const UNSCREENED_BAR = 'bg-[var(--muted-foreground)]/25'

const RUN_SEED_BY_ROLE = Object.fromEntries(
  Object.keys(SCREENING_RUBRICS).map((jobId) => [Number(jobId), SEED_SCREENING_RUN_AT]),
) as Record<number, string>

/**
 * Employer AI screening desk.
 *
 * A role-first review surface: choose a live role, inspect the rubric and run
 * snapshot, then read the evidence behind each score. Scores, rubric edits, and
 * review calls are local until the screening-service endpoints are wired, like
 * the other employer demo screens.
 */
export function EmployerScreeningPage() {
  const jobs = useEmployerJobs()
  const [rubrics, setRubrics] = React.useState<Record<number, ScreeningRubric>>(() => ({
    ...SCREENING_RUBRICS,
  }))
  const [records, setRecords] = React.useState<ScreeningRecord[]>(() =>
    buildInitialScreeningRecords(SCREENING_RUBRICS),
  )
  const [lastRunAt, setLastRunAt] = React.useState<Record<number, string>>(() => ({
    ...RUN_SEED_BY_ROLE,
  }))
  const [dirtyRoles, setDirtyRoles] = React.useState<Set<number>>(() => new Set())
  const [roleId, setRoleId] = React.useState(0)
  const [filter, setFilter] = React.useState<ScreeningFilter>('ALL')
  const [sort, setSort] = React.useState<ScreeningSort>('priority')
  const [search, setSearch] = React.useState('')
  const [selectedId, setSelectedId] = React.useState(0)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [rubricOpen, setRubricOpen] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState('')
  const detailRef = React.useRef<HTMLDivElement>(null)

  const applicationById = React.useMemo(
    () => new Map(APPLICATIONS.map((application) => [application.id, application])),
    [],
  )
  const recordById = React.useMemo(
    () => new Map(records.map((record) => [record.applicationId, record])),
    [records],
  )

  const liveJobs = React.useMemo(
    () => jobs.filter((job) => job.status === 'ACTIVE'),
    [jobs],
  )
  const liveApplications = React.useMemo(() => {
    const liveIds = new Set(liveJobs.map((job) => job.id))
    return APPLICATIONS.filter((application) => liveIds.has(application.job.id))
  }, [liveJobs])
  const availableRoles = React.useMemo(
    () =>
      liveJobs.filter((job) =>
        liveApplications.some((application) => application.job.id === job.id),
      ),
    [liveApplications, liveJobs],
  )
  const anyDirty = availableRoles.some((job) => dirtyRoles.has(job.id))
  const activeRole =
    availableRoles.find((job) => job.id === roleId) ?? availableRoles[0] ?? null
  const activeRubric = activeRole ? rubrics[activeRole.id] ?? null : null
  const activeRoleDirty = activeRole ? dirtyRoles.has(activeRole.id) : false

  const allLiveEntries = React.useMemo(
    () =>
      liveApplications.flatMap((application) => {
        const record = recordById.get(application.id)
        return record ? [{ application, record }] : []
      }),
    [liveApplications, recordById],
  )
  const headerCounts = React.useMemo(
    () => countScreeningStatuses(allLiveEntries.map((entry) => entry.record)),
    [allLiveEntries],
  )
  const reviewBelowAuto =
    headerCounts.REVIEW_RECOMMENDED + headerCounts.PENDING_REVIEW

  const roleEntries = React.useMemo(() => {
    if (!activeRole) return []
    return liveApplications
      .filter((application) => application.job.id === activeRole.id)
      .flatMap((application) => {
        const record = recordById.get(application.id)
        return record ? [{ application, record }] : []
      })
  }, [activeRole, liveApplications, recordById])
  const roleCounts = React.useMemo(
    () => countScreeningStatuses(roleEntries.map((entry) => entry.record)),
    [roleEntries],
  )
  const roleNeedsCall =
    roleCounts.REVIEW_RECOMMENDED +
    roleCounts.PENDING_REVIEW +
    roleCounts.NOT_SCREENED
  const roleUnscreened = roleCounts.NOT_SCREENED
  const roleDecisions = roleEntries.filter((entry) => entry.record.decision).length

  const filtered = React.useMemo(() => {
    const needle = search.trim().toLowerCase()

    return roleEntries
      .filter(({ application, record }) => {
        if (filter === 'NEEDS_CALL' && !needsHumanCall(record.status)) return false
        if (filter === 'AUTO_SHORTLISTED' && record.status !== 'AUTO_SHORTLISTED') return false
        if (filter === 'LOW_MATCH' && record.status !== 'LOW_MATCH') return false
        if (filter === 'NOT_SCREENED' && record.status !== 'NOT_SCREENED') return false
        if (!needle) return true

        const haystack = [
          applicationName(application),
          application.candidate.email,
          application.resume.personalInfo.headline,
          application.resume.summary,
          ...application.resume.skills.map((skill) => skill.skillName),
          ...application.resume.workExperiences.flatMap((work) => [
            work.position,
            work.companyName,
          ]),
        ]
          .join(' ')
          .toLowerCase()

        return haystack.includes(needle)
      })
      .sort((a, b) => {
        if (sort === 'score') {
          if (a.record.score === null && b.record.score === null) {
            return new Date(b.application.appliedAt).getTime() - new Date(a.application.appliedAt).getTime()
          }
          if (a.record.score === null) return 1
          if (b.record.score === null) return -1
          return b.record.score - a.record.score
        }
        if (sort === 'newest') {
          return new Date(b.application.appliedAt).getTime() - new Date(a.application.appliedAt).getTime()
        }
        if (sort === 'name') {
          return applicationName(a.application).localeCompare(applicationName(b.application))
        }

        const rank = statusRank(a.record.status) - statusRank(b.record.status)
        if (rank !== 0) return rank
        if (a.record.score === null && b.record.score === null) {
          return new Date(b.application.appliedAt).getTime() - new Date(a.application.appliedAt).getTime()
        }
        if (a.record.score === null) return 1
        if (b.record.score === null) return -1
        return b.record.score - a.record.score
      })
  }, [filter, roleEntries, search, sort])

  const activeEntry = filtered.find((entry) => entry.application.id === selectedId) ?? filtered[0] ?? null
  const activeRoleLastRun = activeRole ? lastRunAt[activeRole.id] : null
  const hasFilters = filter !== 'ALL' || search.trim().length > 0

  const filterOptions: Array<{ value: ScreeningFilter; count: number }> = [
    { value: 'ALL', count: roleEntries.length },
    { value: 'NEEDS_CALL', count: roleNeedsCall },
    { value: 'AUTO_SHORTLISTED', count: roleCounts.AUTO_SHORTLISTED },
    { value: 'LOW_MATCH', count: roleCounts.LOW_MATCH },
    { value: 'NOT_SCREENED', count: roleCounts.NOT_SCREENED },
  ]

  function clearFilters() {
    setFilter('ALL')
    setSearch('')
  }

  function selectRole(jobId: number) {
    setRoleId(jobId)
    setFilter('ALL')
    setSearch('')
    setSelectedId(0)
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

  function scoreEntries(
    entries: ScreeningEntry[],
    rubric: ScreeningRubric,
    role: EmployerJob,
    scoredAt: string,
  ) {
    const nextRecords = new Map(records.map((record) => [record.applicationId, record]))
    for (const { application, record } of entries) {
      nextRecords.set(
        application.id,
        createScreeningRecord(application, rubric, scoredAt, record),
      )
    }

    setRecords([...nextRecords.values()])
    setLastRunAt((current) => ({ ...current, [role.id]: scoredAt }))
    setDirtyRoles((current) => {
      const next = new Set(current)
      next.delete(role.id)
      return next
    })
  }

  function runScreening() {
    if (!activeRole || !activeRubric) return

    const pending = roleEntries.filter((entry) => entry.record.score === null)
    const entriesToScore = activeRoleDirty
      ? roleEntries
      : pending.length > 0
        ? pending
        : roleEntries

    scoreEntries(entriesToScore, activeRubric, activeRole, DEMO_NOW)

    if (activeRoleDirty) {
      setAnnouncement(
        `Rubric applied. ${entriesToScore.length} applications re-screened for ${activeRole.title}.`,
      )
    } else if (pending.length > 0) {
      setAnnouncement(
        `${pending.length} waiting ${pending.length === 1 ? 'application' : 'applications'} screened for ${activeRole.title}.`,
      )
    } else {
      setAnnouncement(
        `${entriesToScore.length} applications re-screened for ${activeRole.title}.`,
      )
    }
  }

  function screenApplication(applicationId: number) {
    const application = applicationById.get(applicationId)
    if (!application) return
    const rubric = rubrics[application.job.id]
    if (!rubric) return
    const existing = recordById.get(applicationId)
    if (!existing) return

    const nextRecord = createScreeningRecord(application, rubric, DEMO_NOW, existing)
    setRecords((current) =>
      current.map((record) => (record.applicationId === applicationId ? nextRecord : record)),
    )

    // A single screen is a complete run when the rubric is current. If the
    // role is dirty, the rest of the role still needs the new rubric.
    if (!dirtyRoles.has(application.job.id)) {
      setLastRunAt((current) => ({ ...current, [application.job.id]: DEMO_NOW }))
    }

    setAnnouncement(`${applicationName(application)} screened. New score ${nextRecord.score}.`)
  }

  function recordDecision(
    applicationId: number,
    decision: ScreeningReviewDecision | null,
  ) {
    const application = applicationById.get(applicationId)
    if (!application) return

    setRecords((current) =>
      current.map((record) =>
        record.applicationId === applicationId
          ? {
              ...record,
              decision,
              decidedAt: decision ? DEMO_NOW : null,
            }
          : record,
      ),
    )

    setAnnouncement(
      decision
        ? `${applicationName(application)} marked ${SCREENING_REVIEW_DECISION_LABEL[
            decision
          ].toLowerCase()}.`
        : `Review call cleared for ${applicationName(application)}.`,
    )
  }

  function saveRubric(next: ScreeningRubric) {
    if (!activeRole) return
    setRubrics((current) => ({ ...current, [activeRole.id]: cloneRubric(next) }))
    setDirtyRoles((current) => {
      const updated = new Set(current)
      updated.add(activeRole.id)
      return updated
    })
    setAnnouncement(`Screening rubric saved for ${activeRole.title}. Run screening to apply it.`)
  }

  function roleCountsFor(job: EmployerJob) {
    return countScreeningStatuses(
      liveApplications
        .filter((application) => application.job.id === job.id)
        .flatMap((application) => {
          const record = recordById.get(application.id)
          return record ? [record] : []
        }),
    )
  }

  if (!activeRole || !activeRubric) {
    return (
      <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
        <header className="max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--neu-accent-ink)]">
            Screening desk
          </p>
          <h1 className="mt-2 text-[30px] font-bold leading-tight tracking-[-0.04em] text-[var(--foreground)] md:text-[36px]">
            AI screening
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
            A first pass with the reasoning left on. Publish a role with applications to open a
            screening room.
          </p>
        </header>
        <Card variant="raised" className="mt-6 items-center gap-3 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset)]">
            <HugeiconsIcon icon={AiBrain01Icon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">No live roles to screen</p>
            <p className="mx-auto mt-1 max-w-sm text-[11.5px] leading-5 text-[var(--muted-foreground)]">
              Screening rooms appear when a published role has applications. The inbox still holds
              every application.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/employer/jobs" className={buttonClassName({ variant: 'soft' })}>
              <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={1.8} aria-hidden="true" />
              Job postings
            </Link>
            <Link to="/employer/applications" className={buttonClassName({ variant: 'ghost' })}>
              <HugeiconsIcon icon={UserMultipleIcon} strokeWidth={1.8} aria-hidden="true" />
              Applications
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--neu-accent-ink)]">
              Screening desk
            </p>
            <Badge
              variant={
                headerCounts.NOT_SCREENED > 0 || anyDirty ? 'primary' : 'success'
              }
            >
              {headerCounts.NOT_SCREENED > 0
                ? `${headerCounts.NOT_SCREENED} waiting for a first pass`
                : anyDirty
                  ? 'Rubric edits pending'
                  : 'Every live application screened'}
            </Badge>
          </div>

          <h1 className="mt-2 text-[30px] font-bold leading-tight tracking-[-0.04em] text-[var(--foreground)] md:text-[36px]">
            AI screening
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
            A first pass with the reasoning left on. Set the rubric for a role, inspect the evidence
            behind every score, and keep the hiring call with a person.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{liveApplications.length}</strong>{' '}
              live applications
            </span>
            <span className="size-1 rounded-full bg-[var(--muted-foreground)]/40" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">
                {headerCounts.AUTO_SHORTLISTED}
              </strong>{' '}
              auto-shortlisted
            </span>
            <span className="hidden size-1 rounded-full bg-[var(--muted-foreground)]/40 min-[360px]:block" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{reviewBelowAuto}</strong>{' '}
              scored below auto
            </span>
            <span className="hidden size-1 rounded-full bg-[var(--muted-foreground)]/40 min-[360px]:block" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{headerCounts.NOT_SCREENED}</strong>{' '}
              waiting
            </span>
            <span className="hidden size-1 rounded-full bg-[var(--muted-foreground)]/40 min-[360px]:block" aria-hidden="true" />
            <span>Across {availableRoles.length} live roles</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
          <Link to="/employer/applications" className={buttonClassName({ variant: 'soft' })}>
            <HugeiconsIcon icon={UserMultipleIcon} strokeWidth={1.8} aria-hidden="true" />
            Applications
          </Link>
          <Link to="/employer/jobs" className={buttonClassName({ variant: 'ghost' })}>
            <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={1.8} aria-hidden="true" />
            Job postings
          </Link>
        </div>
      </header>

      <Card variant="raised" className="mt-6 gap-0 overflow-hidden py-0">
        <div className="px-4 pb-3 pt-4 md:px-5 md:pt-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                Live roles
              </p>
              <h2 className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                Screening rooms
              </h2>
            </div>
            <p className="text-[10.5px] text-[var(--muted-foreground)]">
              Each role keeps its own rubric and run snapshot.
            </p>
          </div>

          <div
            role="group"
            aria-label="Choose a role to screen"
            className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
          >
            {availableRoles.map((job) => {
              const counts = roleCountsFor(job)
              const needsCall =
                counts.REVIEW_RECOMMENDED + counts.PENDING_REVIEW + counts.NOT_SCREENED
              const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
              const active = activeRole.id === job.id
              return (
                <button
                  key={job.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${job.title}, ${total} applications, ${needsCall} need a human call${active ? ', selected' : ''}`}
                  onClick={() => selectRole(job.id)}
                  className={cn(
                    'group flex min-w-[14rem] flex-1 flex-col rounded-[var(--neu-radius-control)] border px-3 py-2.5 text-left outline-hidden transition-[background-color,box-shadow,border-color] duration-[var(--neu-duration)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none',
                    active
                      ? 'border-[color:var(--neu-selected-border)] bg-[var(--neu-selected)] shadow-[var(--neu-shadow-inset-sm)]'
                      : 'border-[color:var(--border)] bg-[var(--neu-surface-soft)] shadow-[var(--neu-shadow-raised-sm)] hover:bg-[var(--neu-surface)] hover:shadow-[var(--neu-shadow-hover)]',
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--muted-foreground)]">
                    <HugeiconsIcon
                      icon={active ? SparklesIcon : Briefcase01Icon}
                      strokeWidth={1.7}
                      className="size-3.5 text-[var(--neu-accent-ink)]"
                      aria-hidden="true"
                    />
                    {active ? 'Viewing' : 'Live role'}
                    <span className="ms-auto text-[10px] tabular-nums">{total} apps</span>
                  </span>
                  <span className="mt-1 block truncate text-[12.5px] font-semibold text-[var(--foreground)]">
                    {job.title}
                  </span>
                  <span className="mt-0.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
                    {needsCall} {needsCall === 1 ? 'needs' : 'need'} a human call
                    {counts.NOT_SCREENED > 0 ? ` · ${counts.NOT_SCREENED} waiting` : ''}
                  </span>
                  <span className="mt-2.5">
                    <StatusBar counts={counts} total={total} />
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="border-t border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-4 py-4 md:px-5">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_auto] xl:items-center">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                  Run snapshot
                </p>
                <span className="text-[10px] tabular-nums text-[var(--muted-foreground)]">
                  {activeRoleLastRun
                    ? `Run ${formatRunTime(activeRoleLastRun)}`
                    : 'Not run yet'}
                </span>
              </div>
              <div className="mt-2">
                <StatusBar counts={roleCounts} total={roleEntries.length} />
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {STATUS_ORDER.map((status) => (
                  <li
                    key={status}
                    className={cn(
                      'inline-flex items-center gap-1 text-[10px] font-medium',
                      roleCounts[status] > 0
                        ? 'text-[var(--muted-foreground)]'
                        : 'text-[var(--muted-foreground)]/55',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'size-1.5 rounded-full',
                        status === 'NOT_SCREENED'
                          ? UNSCREENED_BAR
                          : STATUS_BAR_CLASS[status],
                      )}
                    />
                    {AI_SHORTLIST_STATUS_LABEL[status]}{' '}
                    <span className="font-semibold tabular-nums text-[var(--foreground)]">
                      {roleCounts[status]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                  Rubric
                </p>
                {activeRoleDirty ? (
                  <Badge variant="primary" className="text-[9.5px]">
                    Edited
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-[11.5px] font-semibold leading-5 text-[var(--foreground)]">
                {formatWeights(activeRubric.weights)}
              </p>
              <p className="mt-0.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
                Auto-shortlist at {activeRubric.autoShortlistThreshold} · {activeRubric.minYears}+ years
                {activeRoleDirty ? ' · run to refresh scores' : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 xl:justify-end">
              <Button variant="soft" size="sm" onClick={() => setRubricOpen(true)}>
                <HugeiconsIcon icon={SlidersHorizontalIcon} strokeWidth={1.8} aria-hidden="true" />
                Edit rubric
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={runScreening}
                className="border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]"
              >
                <HugeiconsIcon icon={RefreshIcon} strokeWidth={1.9} aria-hidden="true" />
                {activeRoleDirty
                  ? 'Apply rubric & screen'
                  : roleUnscreened > 0
                    ? `Screen ${roleUnscreened} waiting`
                    : 'Re-run screening'}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(21rem,0.72fr)_minmax(0,1.28fr)]">
        <Card
          variant="raised"
          className="gap-0 overflow-hidden py-0 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)]"
        >
          <CardHeader className="px-4 pb-3 pt-4 md:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <CardTitle>Review queue</CardTitle>
                <CardDescription className="mt-0.5 text-[11.5px]">
                  {activeRole.title} ·{' '}
                  {filtered.length === roleEntries.length
                    ? `${roleEntries.length} applications`
                    : `${filtered.length} of ${roleEntries.length} applications`}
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
                placeholder="Search name, skill, or company"
                aria-label="Search screening candidates"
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

            <div className="mt-2 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
              <Select
                value={filter}
                onChange={(event) => setFilter(event.target.value as ScreeningFilter)}
                aria-label="Filter screening results"
                className="h-9 min-w-0 text-[12px]"
              >
                {filterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {SCREENING_FILTER_LABEL[option.value]} ({option.count})
                  </SelectItem>
                ))}
              </Select>

              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value as ScreeningSort)}
                aria-label="Sort screening results"
                className="h-9 min-w-0 text-[12px]"
              >
                {(Object.keys(SCREENING_SORT_LABEL) as ScreeningSort[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {SCREENING_SORT_LABEL[value]}
                  </SelectItem>
                ))}
              </Select>
            </div>
          </CardContent>

          <ScrollArea
            className="min-h-0 flex-1 xl:max-h-[calc(100dvh-27rem)]"
            aria-label="Screening results"
            tabIndex={0}
          >
            {filtered.length > 0 ? (
              <ul className="flex flex-col">
                {filtered.map((entry) => (
                  <li key={entry.application.id}>
                    <ScreeningRow
                      application={entry.application}
                      record={entry.record}
                      active={activeEntry?.application.id === entry.application.id}
                      onSelect={selectApplication}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
                  <HugeiconsIcon icon={Target02Icon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                  No applications match
                </p>
                <p className="mt-1 max-w-[18rem] text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                  Try another signal filter or clear the search to bring the role’s queue back.
                </p>
                <Button variant="soft" size="sm" onClick={clearFilters} className="mt-3">
                  Clear filters
                </Button>
              </div>
            )}
          </ScrollArea>

          <CardFooter className="border-t border-[color:var(--border)] px-4 py-3 md:px-5">
            <span className="text-[10.5px] font-medium text-[var(--muted-foreground)]">
              {roleDecisions > 0
                ? `${roleDecisions} ${roleDecisions === 1 ? 'call' : 'calls'} recorded`
                : 'No calls recorded yet'}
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
                {SCREENING_SORT_LABEL[sort]}
              </span>
            )}
          </CardFooter>
        </Card>

        <div ref={detailRef} className="hidden scroll-mt-24 xl:block">
          {activeEntry ? (
            <Card variant="raised" className="gap-0 overflow-hidden py-0">
              <ScreeningDetail
                key={activeEntry.application.id}
                application={activeEntry.application}
                record={activeEntry.record}
                rubric={activeRubric}
                dirty={activeRoleDirty}
                idPrefix="desktop-"
                onScreen={screenApplication}
                onDecision={recordDecision}
              />
            </Card>
          ) : (
            <EmptyDetail onClear={clearFilters} />
          )}
        </div>
      </div>

      <p className="mt-5 flex flex-wrap items-center gap-1.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
        <span className="size-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
        Screening scores, rubric edits, and review calls are seeded and stay local until the
        screening service is wired. Only applications on live roles appear here.
      </p>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          id="employer-screening-sheet"
          tabIndex={-1}
          initialFocus={() => document.getElementById('employer-screening-sheet')}
          className="w-[min(34rem,calc(100vw-1rem))] gap-0 p-0 pt-14"
        >
          <SheetTitle className="sr-only">Screening details</SheetTitle>
          <SheetDescription className="sr-only">
            Read the model’s evidence for this application, record your review call, and open the
            full application.
          </SheetDescription>
          {activeEntry ? (
            <ScreeningDetail
              key={activeEntry.application.id}
              application={activeEntry.application}
              record={activeEntry.record}
              rubric={activeRubric}
              dirty={activeRoleDirty}
              idPrefix="sheet-"
              onScreen={screenApplication}
              onDecision={recordDecision}
            />
          ) : (
            <div className="px-6 py-8">
              <EmptyDetail onClear={clearFilters} embedded />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {rubricOpen ? (
        <RubricDialog
          key={activeRole.id}
          open={rubricOpen}
          onOpenChange={setRubricOpen}
          roleTitle={activeRole.title}
          rubric={activeRubric}
          onSave={saveRubric}
        />
      ) : null}
    </div>
  )
}

function StatusBar({
  counts,
  total,
}: {
  counts: Record<(typeof STATUS_ORDER)[number], number>
  total: number
}) {
  return (
    <span
      className="flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-[var(--neu-surface)] shadow-[var(--neu-shadow-inset-sm)]"
      role="img"
      aria-label={STATUS_ORDER.map(
        (status) => `${AI_SHORTLIST_STATUS_LABEL[status]} ${counts[status]}`,
      ).join(', ')}
    >
      {STATUS_ORDER.map((status) => {
        const count = counts[status]
        if (count === 0) return null
        return (
          <span
            key={status}
            className={cn(
              'h-full first:rounded-l-full last:rounded-r-full',
              status === 'NOT_SCREENED'
                ? UNSCREENED_BAR
                : STATUS_BAR_CLASS[status],
            )}
            style={{ width: `${total > 0 ? (count / total) * 100 : 0}%` }}
          />
        )
      })}
    </span>
  )
}

function formatWeights(weights: ScreeningSignals) {
  return SCREENING_DIMENSIONS.map(
    (dimension) => `${SCREENING_DIMENSION_LABEL[dimension]} ${weights[dimension]}%`,
  ).join(' · ')
}

function formatRunTime(value: string) {
  const date = new Date(value)
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(date)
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
        <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-semibold text-[var(--foreground)]">No application in view</p>
        <p className="mt-1 max-w-xs text-[11.5px] leading-5 text-[var(--muted-foreground)]">
          The current filters don’t return an application. Clear them to reopen the screening
          queue.
        </p>
      </div>
      <Button variant="soft" size="sm" onClick={onClear}>
        Clear filters
      </Button>
    </Card>
  )
}
