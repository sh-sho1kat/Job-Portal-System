import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  Search02Icon,
  StarIcon,
  UserCheckIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
} from '@/components/ui/avatar'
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
import { useEmployerJobs } from '../jobs/store'
import { CandidateDetail } from './components/candidate-detail'
import { CandidateRow } from './components/candidate-row'
import type {
  CandidateAvailability,
  CandidateNote,
  OutreachChannel,
  OutreachEntry,
  TalentCandidate,
} from './data'
import {
  AVAILABILITY_LABEL,
  CANDIDATES,
  DEMO_NOW,
  REVIEWER,
  SOURCE_LABEL,
  WORK_MODE_LABEL,
  fullName,
  initials,
} from './data'

type RoleFilter = 'ALL' | number
type AvailabilityFilter = 'ALL' | CandidateAvailability
type SortOption = 'recent' | 'added' | 'name' | 'experience'

const SORT_LABEL: Record<SortOption, string> = {
  recent: 'Recently active',
  added: 'Newest to pool',
  name: 'Name A–Z',
  experience: 'Most experience',
}

const AVAILABILITY_ORDER: CandidateAvailability[] = [
  'AVAILABLE_NOW',
  'OPEN_TO_OFFERS',
  'NOT_LOOKING',
]

const DEFAULT_SELECTED_ID =
  [...CANDIDATES].sort(
    (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime(),
  )[0]?.id ?? 0

/**
 * Employer talent pool.
 *
 * The screen is a directory, not a second application inbox: profiles can be
 * set aside for any live role, and the role shelf is both the shortlist
 * overview and the role filter. The split view keeps the pool scannable while
 * one profile stays open; below xl the profile opens in a sheet.
 */
export function EmployerCandidatesPage() {
  const jobs = useEmployerJobs()
  const [candidates, setCandidates] = React.useState<TalentCandidate[]>(CANDIDATES)
  const [roleFilter, setRoleFilter] = React.useState<RoleFilter>('ALL')
  const [availabilityFilter, setAvailabilityFilter] = React.useState<AvailabilityFilter>('ALL')
  const [shortlistedOnly, setShortlistedOnly] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const [sort, setSort] = React.useState<SortOption>('recent')
  const [selectedId, setSelectedId] = React.useState<number>(DEFAULT_SELECTED_ID)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState('')
  const detailRef = React.useRef<HTMLDivElement>(null)

  const liveJobs = React.useMemo(
    () => jobs.filter((job) => job.status === 'ACTIVE'),
    [jobs],
  )
  const activeRoleFilter =
    roleFilter === 'ALL' || liveJobs.some((job) => job.id === roleFilter) ? roleFilter : 'ALL'

  const allShortlisted = React.useMemo(
    () => candidates.filter((candidate) => candidate.shortlistedFor.length > 0),
    [candidates],
  )
  const totalShortlisted = allShortlisted.length
  const availableNow = candidates.filter(
    (candidate) => candidate.availability === 'AVAILABLE_NOW',
  ).length

  const filtered = React.useMemo(() => {
    const needle = search.trim().toLowerCase()

    return candidates
      .filter((candidate) => {
        if (activeRoleFilter !== 'ALL' && !candidate.shortlistedFor.includes(activeRoleFilter)) {
          return false
        }
        if (availabilityFilter !== 'ALL' && candidate.availability !== availabilityFilter) {
          return false
        }
        if (shortlistedOnly && candidate.shortlistedFor.length === 0) return false
        if (!needle) return true

        const haystack = [
          fullName(candidate),
          candidate.email,
          candidate.headline,
          candidate.summary,
          candidate.currentTitle,
          candidate.currentCompany,
          candidate.city,
          candidate.state,
          candidate.country,
          AVAILABILITY_LABEL[candidate.availability],
          WORK_MODE_LABEL[candidate.workMode],
          SOURCE_LABEL[candidate.source],
          candidate.sourceDetail,
          ...candidate.skills.map((skill) => skill.name),
          ...candidate.work.flatMap((work) => [work.title, work.company]),
          ...candidate.education.flatMap((entry) => [entry.institution, entry.degree, entry.field]),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return haystack.includes(needle)
      })
      .sort((a, b) => {
        if (sort === 'added') {
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
        }
        if (sort === 'name') {
          return fullName(a).localeCompare(fullName(b))
        }
        if (sort === 'experience') {
          return b.yearsExperience - a.yearsExperience || fullName(a).localeCompare(fullName(b))
        }
        return new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
      })
  }, [activeRoleFilter, availabilityFilter, candidates, search, shortlistedOnly, sort])

  const activeCandidate =
    filtered.find((candidate) => candidate.id === selectedId) ?? filtered[0] ?? null

  const hasFilters =
    activeRoleFilter !== 'ALL' ||
    availabilityFilter !== 'ALL' ||
    shortlistedOnly ||
    search.trim().length > 0

  const roleCards = liveJobs.map((job) => ({
    job,
    people: candidates.filter((candidate) => candidate.shortlistedFor.includes(job.id)),
  }))

  function clearFilters() {
    setRoleFilter('ALL')
    setAvailabilityFilter('ALL')
    setShortlistedOnly(false)
    setSearch('')
  }

  function selectCandidate(candidate: TalentCandidate) {
    setSelectedId(candidate.id)

    if (!window.matchMedia('(min-width: 1280px)').matches) {
      setSheetOpen(true)
      return
    }

    const detail = detailRef.current
    if (detail && detail.getBoundingClientRect().top < 72) {
      detail.scrollIntoView({ block: 'start' })
    }
  }

  function toggleShortlist(candidateId: number, jobId: number) {
    const target = candidates.find((candidate) => candidate.id === candidateId)
    const job = jobs.find((entry) => entry.id === jobId)
    if (!target) return

    const wasShortlisted = target.shortlistedFor.includes(jobId)
    setCandidates((current) =>
      current.map((candidate) =>
        candidate.id === candidateId
          ? {
              ...candidate,
              shortlistedFor: wasShortlisted
                ? candidate.shortlistedFor.filter((id) => id !== jobId)
                : [...candidate.shortlistedFor, jobId],
            }
          : candidate,
      ),
    )
    setAnnouncement(
      `${fullName(target)} ${wasShortlisted ? 'removed from' : 'added to'} the ${
        job?.title ?? 'role'
      } shortlist.`,
    )
  }

  function addNote(candidateId: number, content: string) {
    const target = candidates.find((candidate) => candidate.id === candidateId)
    if (!target) return

    const note: CandidateNote = {
      id: Date.now(),
      authorName: REVIEWER.name,
      content,
      createdAt: DEMO_NOW,
    }

    setCandidates((current) =>
      current.map((candidate) =>
        candidate.id === candidateId
          ? { ...candidate, notes: [...candidate.notes, note] }
          : candidate,
      ),
    )
    setAnnouncement(`Private note added for ${fullName(target)}.`)
  }

  function deleteNote(candidateId: number, noteId: number) {
    setCandidates((current) =>
      current.map((candidate) =>
        candidate.id === candidateId
          ? { ...candidate, notes: candidate.notes.filter((note) => note.id !== noteId) }
          : candidate,
      ),
    )
    setAnnouncement('Private note deleted.')
  }

  function addOutreach(
    candidateId: number,
    channel: OutreachChannel,
    summary: string,
  ) {
    const target = candidates.find((candidate) => candidate.id === candidateId)
    if (!target) return

    const entry: OutreachEntry = {
      id: Date.now(),
      channel,
      summary,
      authorName: REVIEWER.name,
      occurredAt: DEMO_NOW,
    }

    setCandidates((current) =>
      current.map((candidate) =>
        candidate.id === candidateId
          ? { ...candidate, outreach: [...candidate.outreach, entry] }
          : candidate,
      ),
    )
    setAnnouncement(`Outreach logged for ${fullName(target)}.`)
  }

  const selectedRole =
    activeRoleFilter === 'ALL' ? null : liveJobs.find((job) => job.id === activeRoleFilter) ?? null

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--neu-accent-ink)]">
              Talent network
            </p>
            <Badge variant={totalShortlisted > 0 ? 'primary' : 'soft'}>
              {totalShortlisted} shortlisted
            </Badge>
          </div>

          <h1 className="mt-2 text-[30px] font-bold leading-tight tracking-[-0.04em] text-[var(--foreground)] md:text-[36px]">
            Candidates
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
            Your bench across every role. Search the pool, keep a shortlist for each live role, and
            start the conversation before the brief goes stale.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{candidates.length}</strong>{' '}
              profiles
            </span>
            <span className="hidden size-1 rounded-full bg-[var(--muted-foreground)]/40 min-[360px]:block" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{totalShortlisted}</strong>{' '}
              shortlisted
            </span>
            <span className="hidden size-1 rounded-full bg-[var(--muted-foreground)]/40 min-[360px]:block" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[var(--foreground)]">{availableNow}</strong>{' '}
              available now
            </span>
            <span className="hidden size-1 rounded-full bg-[var(--muted-foreground)]/40 min-[360px]:block" aria-hidden="true" />
            <span>
              Across {liveJobs.length} live {liveJobs.length === 1 ? 'role' : 'roles'}
            </span>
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

      <section aria-labelledby="role-shortlists-heading" className="mt-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <h2
              id="role-shortlists-heading"
              className="text-sm font-semibold text-[var(--foreground)]"
            >
              Shortlists by role
            </h2>
            <p className="mt-0.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
              A live bench for each open role. Pick one to narrow the pool, then add or remove roles
              from a profile.
            </p>
          </div>
          <Link
            to="/employer/jobs"
            className="inline-flex items-center gap-1 rounded-[var(--neu-radius-small)] text-[11px] font-semibold text-[var(--neu-accent-ink)] outline-hidden transition-colors hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]"
          >
            Manage roles
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.9} className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div
          role="group"
          aria-label="Filter candidates by role shortlist"
          className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-4"
        >
          <RoleShortlistCard
            title="All talent"
            label="All roles"
            people={candidates}
            caption={`${candidates.length} profiles`}
            active={activeRoleFilter === 'ALL'}
            onClick={() => setRoleFilter('ALL')}
            icon={UserMultipleIcon}
          />
          {roleCards.map(({ job, people }) => (
            <RoleShortlistCard
              key={job.id}
              title={job.title}
              label="Live role"
              people={people}
              caption={`${people.length} shortlisted`}
              active={activeRoleFilter === job.id}
              onClick={() => setRoleFilter(job.id)}
              icon={Briefcase01Icon}
            />
          ))}
          {liveJobs.length === 0 ? (
            <Link
              to="/employer/jobs/new"
              className="flex min-w-[13rem] flex-1 flex-col justify-center rounded-[var(--neu-radius-control)] border border-dashed border-[color:var(--border)] px-3 py-2.5 text-left outline-hidden transition-colors hover:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]"
            >
              <span className="text-[10px] font-semibold text-[var(--muted-foreground)]">
                No live roles yet
              </span>
              <span className="mt-1 text-[12px] font-semibold text-[var(--foreground)]">
                Publish a role to start a shortlist
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[var(--neu-accent-ink)]">
                Create job
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.9} className="size-3" aria-hidden="true" />
              </span>
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(21rem,0.72fr)_minmax(0,1.28fr)]">
        <Card
          variant="raised"
          className="gap-0 overflow-hidden py-0 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)]"
        >
          <CardHeader className="px-4 pb-3 pt-4 md:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <CardTitle>Talent pool</CardTitle>
                <CardDescription className="mt-0.5 text-[11.5px]">
                  {selectedRole
                    ? `${selectedRole.title} shortlist · ${filtered.length} ${
                        filtered.length === 1 ? 'profile' : 'profiles'
                      }`
                    : filtered.length === candidates.length
                      ? `${candidates.length} profiles across ${liveJobs.length} live roles`
                      : `${filtered.length} of ${candidates.length} profiles`}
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
                aria-label="Search candidates"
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
                value={availabilityFilter}
                onChange={(event) =>
                  setAvailabilityFilter(event.target.value as AvailabilityFilter)
                }
                aria-label="Filter by availability"
                className="h-9 min-w-0 text-[12px]"
              >
                <SelectItem value="ALL">Any availability</SelectItem>
                {AVAILABILITY_ORDER.map((availability) => (
                  <SelectItem key={availability} value={availability}>
                    {AVAILABILITY_LABEL[availability]}
                  </SelectItem>
                ))}
              </Select>

              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                aria-label="Sort candidates"
                className="h-9 min-w-0 text-[12px]"
              >
                {(Object.keys(SORT_LABEL) as SortOption[]).map((value) => (
                  <SelectItem key={value} value={value}>
                    {SORT_LABEL[value]}
                  </SelectItem>
                ))}
              </Select>
            </div>

            <Button
              variant="soft"
              size="sm"
              aria-pressed={shortlistedOnly}
              aria-label={`Show shortlisted candidates only, ${totalShortlisted} candidates`}
              onClick={() => setShortlistedOnly((current) => !current)}
              className={cn(
                'mt-2 h-9 w-full justify-start px-2.5',
                shortlistedOnly &&
                  'text-[var(--primary)] shadow-[var(--neu-shadow-inset)] [background-image:var(--neu-fill-inset)]',
              )}
            >
              <HugeiconsIcon
                icon={StarIcon}
                strokeWidth={shortlistedOnly ? 2.2 : 1.8}
                aria-hidden="true"
              />
              Shortlisted only
              <span className="ms-auto text-[10px] font-bold tabular-nums text-[var(--muted-foreground)]">
                {totalShortlisted}
              </span>
            </Button>
          </CardContent>

          <ScrollArea
            className="min-h-0 flex-1 xl:max-h-[calc(100dvh-26rem)]"
            aria-label="Candidate results"
            tabIndex={0}
          >
            {filtered.length > 0 ? (
              <ul className="flex flex-col">
                {filtered.map((candidate) => (
                  <li key={candidate.id}>
                    <CandidateRow
                      candidate={candidate}
                      active={activeCandidate?.id === candidate.id}
                      onSelect={selectCandidate}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset)]">
                  <HugeiconsIcon icon={UserCheckIcon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                  No profiles match
                </p>
                <p className="mt-1 max-w-[18rem] text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                  Try another role, availability, or search. Clearing filters brings the full talent
                  pool back.
                </p>
                <Button variant="soft" size="sm" onClick={clearFilters} className="mt-3">
                  Clear filters
                </Button>
              </div>
            )}
          </ScrollArea>

          <CardFooter className="border-t border-[color:var(--border)] px-4 py-3 md:px-5">
            <span className="text-[10.5px] font-medium text-[var(--muted-foreground)]">
              Showing {filtered.length} of {candidates.length}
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
                {SORT_LABEL[sort]}
              </span>
            )}
          </CardFooter>
        </Card>

        <div ref={detailRef} className="hidden scroll-mt-24 xl:block">
          {activeCandidate ? (
            <Card variant="raised" className="gap-0 overflow-hidden py-0">
              <CandidateDetail
                key={activeCandidate.id}
                candidate={activeCandidate}
                liveJobs={liveJobs}
                allJobs={jobs}
                onToggleShortlist={toggleShortlist}
                onAddNote={addNote}
                onDeleteNote={deleteNote}
                onAddOutreach={addOutreach}
              />
            </Card>
          ) : (
            <EmptyDetail onClear={clearFilters} />
          )}
        </div>
      </div>

      <p className="mt-5 flex flex-wrap items-center gap-1.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
        <span className="size-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
        Talent pool data is seeded. Role shortlists, outreach logs, and private notes update locally
        until the candidate directory API is wired.
      </p>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          id="employer-candidate-sheet"
          tabIndex={-1}
          initialFocus={() => document.getElementById('employer-candidate-sheet')}
          className="w-[min(34rem,calc(100vw-1rem))] gap-0 p-0 pt-14"
        >
          <SheetTitle className="sr-only">Candidate profile</SheetTitle>
          <SheetDescription className="sr-only">
            Review the candidate’s profile and experience, set the roles they are shortlisted for,
            and keep outreach and private notes in one place.
          </SheetDescription>
          {activeCandidate ? (
            <CandidateDetail
              key={activeCandidate.id}
              candidate={activeCandidate}
              liveJobs={liveJobs}
              allJobs={jobs}
              onToggleShortlist={toggleShortlist}
              onAddNote={addNote}
              onDeleteNote={deleteNote}
              onAddOutreach={addOutreach}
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

function RoleShortlistCard({
  title,
  label,
  people,
  caption,
  active,
  onClick,
  icon,
}: {
  title: string
  label: string
  people: TalentCandidate[]
  caption: string
  active: boolean
  onClick: () => void
  icon: typeof Briefcase01Icon
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${title}, ${caption}${active ? ', selected' : ''}`}
      onClick={onClick}
      className={cn(
        'group flex min-w-[13rem] flex-1 flex-col rounded-[var(--neu-radius-control)] border px-3 py-2.5 text-left outline-hidden transition-[background-color,box-shadow,border-color] duration-[var(--neu-duration)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none',
        active
          ? 'border-[color:var(--neu-selected-border)] bg-[var(--neu-selected)] shadow-[var(--neu-shadow-inset-sm)]'
          : 'border-[color:var(--border)] bg-[var(--neu-surface-soft)] shadow-[var(--neu-shadow-raised-sm)] hover:bg-[var(--neu-surface)] hover:shadow-[var(--neu-shadow-hover)]',
      )}
    >
      <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--muted-foreground)]">
        <HugeiconsIcon
          icon={icon}
          strokeWidth={1.7}
          className="size-3.5 text-[var(--neu-accent-ink)]"
          aria-hidden="true"
        />
        {label}
      </span>
      <span className="mt-1 block truncate text-[12.5px] font-semibold text-[var(--foreground)]">
        {title}
      </span>
      <span className="mt-2.5 flex min-w-0 items-center justify-between gap-2">
        {people.length > 0 ? (
          <AvatarGroup className="-space-x-1.5">
            {people.slice(0, 3).map((candidate) => (
              <Avatar key={candidate.id} size="sm" className="size-6">
                <AvatarFallback className="text-[8px]">{initials(candidate)}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        ) : (
          <span className="text-[10px] leading-4 text-[var(--muted-foreground)]">
            No shortlists yet
          </span>
        )}
        <span className="shrink-0 text-[10px] font-semibold tabular-nums text-[var(--muted-foreground)]">
          {caption}
        </span>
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
        <HugeiconsIcon icon={UserCheckIcon} strokeWidth={1.5} className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-semibold text-[var(--foreground)]">No profile in view</p>
        <p className="mt-1 max-w-xs text-[11.5px] leading-5 text-[var(--muted-foreground)]">
          The current filters don’t return a candidate. Clear them to reopen the talent pool.
        </p>
      </div>
      <Button variant="soft" size="sm" onClick={onClear}>
        Clear filters
      </Button>
    </Card>
  )
}
