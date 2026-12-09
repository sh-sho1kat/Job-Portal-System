import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  Call02Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  GithubIcon,
  GlobalIcon,
  GraduationScrollIcon,
  Linkedin01Icon,
  Location01Icon,
  Mail01Icon,
  Note01Icon,
  PlusSignIcon,
  Sent02Icon,
  SparklesIcon,
  StarIcon,
  UserIcon,
} from '@hugeicons/core-free-icons'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonClassName } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Select, SelectItem } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { EMPLOYER } from '../../dashboard/data'
import type { EmployerJob } from '../../jobs/data'
import type {
  CandidateSkill,
  OutreachChannel,
  TalentCandidate,
} from '../data'
import {
  AVAILABILITY_LABEL,
  AVAILABILITY_TONE,
  OUTREACH_CHANNEL_LABEL,
  PROFICIENCY_LABEL,
  REVIEWER,
  SOURCE_LABEL,
  WORK_MODE_LABEL,
  candidateLocation,
  formatDate,
  formatDateTime,
  formatEducationRange,
  formatSalary,
  formatWorkRange,
  fullName,
  initials,
  latestOutreach,
} from '../data'

const CLAY_PRIMARY =
  'border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]'

const OUTREACH_ICON: Record<OutreachChannel, typeof Mail01Icon> = {
  EMAIL: Mail01Icon,
  CALL: Call02Icon,
  LINKEDIN: Linkedin01Icon,
  MEETING: Calendar03Icon,
}

interface CandidateDetailProps {
  candidate: TalentCandidate
  liveJobs: EmployerJob[]
  allJobs: EmployerJob[]
  onToggleShortlist: (candidateId: number, jobId: number) => void
  onAddNote: (candidateId: number, content: string) => void
  onDeleteNote: (candidateId: number, noteId: number) => void
  onAddOutreach: (
    candidateId: number,
    channel: OutreachChannel,
    summary: string,
  ) => void
}

/**
 * The talent profile pane shared by the desktop split view and mobile sheet.
 *
 * Shortlists are role-specific and live, while notes and the outreach log stay
 * private to the hiring team. The email action opens the local mail client;
 * the outreach dialog records the follow-up in the demo store.
 */
export function CandidateDetail({
  candidate,
  liveJobs,
  allJobs,
  onToggleShortlist,
  onAddNote,
  onDeleteNote,
  onAddOutreach,
}: CandidateDetailProps) {
  const [noteDraft, setNoteDraft] = React.useState('')
  const [outreachOpen, setOutreachOpen] = React.useState(false)
  const [outreachChannel, setOutreachChannel] = React.useState<OutreachChannel>('EMAIL')
  const [outreachSummary, setOutreachSummary] = React.useState('')
  const noteFieldId = React.useId()
  const channelFieldId = React.useId()
  const outreachFieldId = React.useId()

  const name = fullName(candidate)
  const location = candidateLocation(candidate)
  const shortlistCount = candidate.shortlistedFor.length
  const liveJobIds = new Set(liveJobs.map((job) => job.id))
  const archivedShortlists = candidate.shortlistedFor
    .filter((jobId) => !liveJobIds.has(jobId))
    .map((jobId) => allJobs.find((job) => job.id === jobId)?.title)
    .filter((title): title is string => Boolean(title))
  const latest = latestOutreach(candidate)
  const emailLink = buildEmailHref(candidate)
  const sortedOutreach = React.useMemo(
    () =>
      [...candidate.outreach].sort(
        (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime(),
      ),
    [candidate.outreach],
  )

  const linkItems = [
    { label: 'LinkedIn', href: candidate.links.linkedin, icon: Linkedin01Icon },
    { label: 'GitHub', href: candidate.links.github, icon: GithubIcon },
    { label: 'Portfolio', href: candidate.links.portfolio, icon: GlobalIcon },
  ].filter((link): link is { label: string; href: string; icon: typeof Linkedin01Icon } =>
    Boolean(link.href),
  )

  function submitNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = noteDraft.trim()
    if (!content) return
    onAddNote(candidate.id, content)
    setNoteDraft('')
  }

  function submitOutreach(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const summary = outreachSummary.trim()
    if (!summary) return
    onAddOutreach(candidate.id, outreachChannel, summary)
    setOutreachOpen(false)
    setOutreachChannel('EMAIL')
    setOutreachSummary('')
  }

  return (
    <div className="flex min-w-0 flex-col">
      <header className="border-b border-[color:var(--border)] px-5 pb-5 pt-5 md:px-6">
        <div className="flex items-start gap-3.5">
          <Avatar size="lg" className="mt-0.5 size-14 shrink-0 text-lg">
            <AvatarFallback>{initials(candidate)}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="min-w-0 text-xl font-semibold leading-7 tracking-[-0.025em] text-[var(--foreground)]">
                {name}
              </h2>
              <Badge variant={AVAILABILITY_TONE[candidate.availability]}>
                {AVAILABILITY_LABEL[candidate.availability]}
              </Badge>
              {shortlistCount > 0 ? (
                <Badge variant="primary">
                  <HugeiconsIcon icon={StarIcon} strokeWidth={1.9} aria-hidden="true" />
                  {shortlistCount} {shortlistCount === 1 ? 'role' : 'roles'}
                </Badge>
              ) : null}
              <Badge variant="soft">{SOURCE_LABEL[candidate.source]}</Badge>
            </div>

            <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
              {candidate.headline}
            </p>

            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium text-[var(--muted-foreground)]">
              <HugeiconsIcon
                icon={Briefcase01Icon}
                strokeWidth={1.7}
                className="size-3.5"
                aria-hidden="true"
              />
              <span>{candidate.currentTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{candidate.currentCompany}</span>
              <span aria-hidden="true">·</span>
              <span>{WORK_MODE_LABEL[candidate.workMode]}</span>
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
              <a
                href={emailLink}
                className="inline-flex min-w-0 items-center gap-1.5 transition-colors hover:text-[var(--foreground)] hover:underline"
              >
                <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                <span className="truncate">{candidate.email}</span>
              </a>
              <a
                href={`tel:${candidate.phoneNumber.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--foreground)] hover:underline"
              >
                <HugeiconsIcon icon={Call02Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                {candidate.phoneNumber}
              </a>
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={Location01Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                {location}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a href={emailLink} className={buttonClassName({ variant: 'primary', className: CLAY_PRIMARY })}>
            <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.8} aria-hidden="true" />
            Email candidate
          </a>
          <Button variant="soft" onClick={() => setOutreachOpen(true)}>
            <HugeiconsIcon icon={Sent02Icon} strokeWidth={1.8} aria-hidden="true" />
            Log outreach
          </Button>
          <span className="ms-auto text-[10.5px] text-[var(--muted-foreground)]">
            Last active {formatDateTime(candidate.lastActiveAt)}
          </span>
        </div>
      </header>

      <Tabs defaultValue="profile" className="gap-0">
        <div className="border-b border-[color:var(--border)] px-5 py-3.5 md:px-6">
          <TabsList className="w-full">
            <TabsTrigger value="profile" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={UserIcon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Profile
            </TabsTrigger>
            <TabsTrigger value="experience" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={Briefcase01Icon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Experience
            </TabsTrigger>
            <TabsTrigger value="contact" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={Note01Icon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Contact
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="profile" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-6">
            <section
              aria-labelledby="role-shortlists-heading"
              className="rounded-[var(--neu-radius-control)] border border-[color:var(--border)] bg-[var(--neu-surface-soft)] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3
                    id="role-shortlists-heading"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                  >
                    <HugeiconsIcon
                      icon={StarIcon}
                      strokeWidth={1.8}
                      className="size-4 text-[var(--neu-accent-ink)]"
                      aria-hidden="true"
                    />
                    Role shortlists
                  </h3>
                  <p className="mt-1 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                    Set this profile aside for the live roles that fit. Changes update the role
                    shortlist across the talent pool.
                  </p>
                </div>
                <Badge variant={shortlistCount > 0 ? 'primary' : 'soft'} className="shrink-0">
                  {shortlistCount}
                </Badge>
              </div>

              {liveJobs.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {liveJobs.map((job) => {
                    const selected = candidate.shortlistedFor.includes(job.id)
                    return (
                      <button
                        key={job.id}
                        type="button"
                        aria-pressed={selected}
                        aria-label={`${selected ? 'Remove' : 'Add'} ${name} ${
                          selected ? 'from' : 'to'
                        } the ${job.title} shortlist`}
                        onClick={() => onToggleShortlist(candidate.id, job.id)}
                        className={cn(
                          'inline-flex max-w-full items-center gap-1.5 rounded-[var(--neu-radius-control)] border px-2.5 py-1.5 text-left text-[11px] font-semibold outline-hidden transition-[background-color,color,box-shadow] duration-[var(--neu-duration)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none',
                          selected
                            ? 'border-[color:var(--neu-selected-border)] bg-[var(--neu-selected)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]'
                            : 'border-[color:var(--border)] bg-[var(--neu-surface)] text-[var(--foreground)] shadow-[var(--neu-shadow-raised-sm)] hover:bg-[var(--neu-surface-soft)] hover:shadow-[var(--neu-shadow-hover)]',
                        )}
                      >
                        <HugeiconsIcon
                          icon={selected ? CheckmarkCircle02Icon : PlusSignIcon}
                          strokeWidth={1.9}
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{job.title}</span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3 py-2.5 text-[11.5px] leading-5 text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset-sm)]">
                  There are no live roles to shortlist for right now. Publish a role from the jobs
                  ledger to start a shortlist.
                </p>
              )}

              {archivedShortlists.length > 0 ? (
                <p className="mt-3 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
                  Also shortlisted for {archivedShortlists.join(', ')}, which{' '}
                  {archivedShortlists.length === 1 ? 'is not a live role' : 'are not live roles'}.
                </p>
              ) : null}
            </section>

            <section aria-labelledby="profile-summary-heading">
              <SectionHeading id="profile-summary-heading" icon={UserIcon}>
                Profile
              </SectionHeading>
              <p className="mt-2.5 text-[13px] leading-6 text-[var(--foreground)]/90">
                {candidate.summary}
              </p>
            </section>

            <section aria-labelledby="candidate-facts-heading">
              <SectionHeading id="candidate-facts-heading" icon={Calendar03Icon}>
                At a glance
              </SectionHeading>
              <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <Fact label="Experience" value={`${candidate.yearsExperience} years`} />
                <Fact label="Availability" value={AVAILABILITY_LABEL[candidate.availability]} />
                <Fact label="Expected salary" value={`${formatSalary(candidate.expectedSalary)}/yr`} />
                <Fact label="Work preference" value={WORK_MODE_LABEL[candidate.workMode]} />
                <Fact label="Available from" value={availableFromLabel(candidate)} />
                <Fact label="In the pool since" value={formatDate(candidate.addedAt)} />
              </dl>
              {candidate.sourceDetail ? (
                <p className="mt-3 border-s-2 border-[var(--primary)] ps-3 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                  <span className="font-semibold text-[var(--foreground)]">
                    {SOURCE_LABEL[candidate.source]}
                  </span>{' '}
                  — {candidate.sourceDetail}
                </p>
              ) : null}
            </section>

            <section aria-labelledby="skills-heading">
              <SectionHeading id="skills-heading" icon={SparklesIcon}>
                Skills
              </SectionHeading>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {candidate.skills.map((skill) => (
                  <SkillRow key={skill.name} skill={skill} />
                ))}
              </ul>
            </section>

            {linkItems.length > 0 ? (
              <section aria-labelledby="links-heading">
                <SectionHeading id="links-heading" icon={ArrowUpRight01Icon}>
                  Links
                </SectionHeading>
                <div className="mt-3 flex flex-wrap gap-2">
                  {linkItems.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonClassName({ variant: 'soft', size: 'sm' })}
                    >
                      <HugeiconsIcon icon={link.icon} strokeWidth={1.8} aria-hidden="true" />
                      {link.label}
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        strokeWidth={1.8}
                        className="size-3 opacity-60"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </TabsContent>

        <TabsContent value="experience" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-7">
            <section aria-labelledby="experience-heading">
              <SectionHeading id="experience-heading" icon={Briefcase01Icon}>
                Experience
              </SectionHeading>
              <ol className="mt-4 flex flex-col gap-5 border-s border-[color:var(--border)] ps-4">
                {candidate.work.map((work) => (
                  <li key={`${work.title}-${work.company}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -start-[1.32rem] top-1.5 size-2.5 rounded-full border border-[var(--primary)] bg-[var(--neu-surface)]"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-[13px] font-semibold leading-5 text-[var(--foreground)]">
                        {work.title}
                      </p>
                      <p className="text-[10.5px] font-medium tabular-nums text-[var(--muted-foreground)]">
                        {formatWorkRange(work)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[var(--muted-foreground)]">
                      {work.company} · {work.location}
                    </p>
                    <p className="mt-2 text-[12.5px] leading-5 text-[var(--foreground)]/80">
                      {work.summary}
                    </p>
                    {work.stack.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {work.stack.map((technology) => (
                          <span
                            key={technology}
                            className="rounded-[var(--neu-radius-small)] bg-[var(--neu-surface-low)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--muted-foreground)]"
                          >
                            {technology}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="education-heading">
              <SectionHeading id="education-heading" icon={GraduationScrollIcon}>
                Education
              </SectionHeading>
              <ul className="mt-3 flex flex-col gap-2.5">
                {candidate.education.map((entry) => (
                  <li
                    key={`${entry.institution}-${entry.degree}`}
                    className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3.5 py-3 shadow-[var(--neu-shadow-inset-sm)]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-[13px] font-semibold text-[var(--foreground)]">
                        {entry.degree} · {entry.field}
                      </p>
                      <p className="text-[10.5px] font-medium tabular-nums text-[var(--muted-foreground)]">
                        {formatEducationRange(entry)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[var(--muted-foreground)]">
                      {entry.institution}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="contact" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-7">
            <section aria-labelledby="outreach-heading">
              <div>
                <SectionHeading id="outreach-heading" icon={Sent02Icon}>
                  Outreach
                </SectionHeading>
                <p className="mt-1.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                  {latest
                    ? `Last contacted ${formatDateTime(latest.occurredAt)}.`
                    : 'No contact logged yet. Email the candidate or log a call from the profile actions above.'}
                </p>
              </div>

              {sortedOutreach.length > 0 ? (
                <ol className="mt-4 flex flex-col gap-2.5">
                  {sortedOutreach.map((entry) => {
                    const ChannelIcon = OUTREACH_ICON[entry.channel]
                    return (
                      <li
                        key={entry.id}
                        className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3.5 py-3 shadow-[var(--neu-shadow-inset-sm)]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-medium text-[var(--muted-foreground)]">
                            <span className="flex size-[18px] items-center justify-center rounded-full bg-[var(--neu-surface-soft)] text-[var(--foreground)]">
                              <HugeiconsIcon icon={ChannelIcon} strokeWidth={1.8} className="size-3" aria-hidden="true" />
                            </span>
                            <span className="font-semibold text-[var(--foreground)]">
                              {OUTREACH_CHANNEL_LABEL[entry.channel]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <time dateTime={entry.occurredAt}>{formatDateTime(entry.occurredAt)}</time>
                          </p>
                          <span className="text-[9.5px] text-[var(--muted-foreground)]">
                            {entry.authorName === REVIEWER.name ? 'You' : entry.authorName}
                          </span>
                        </div>
                        <p className="mt-1.5 whitespace-pre-wrap text-[12.5px] leading-5 text-[var(--foreground)]/90">
                          {entry.summary}
                        </p>
                      </li>
                    )
                  })}
                </ol>
              ) : (
                <div className="mt-4 rounded-[var(--neu-radius-control)] border border-dashed border-[color:var(--border)] px-4 py-5 text-center">
                  <HugeiconsIcon
                    icon={Sent02Icon}
                    strokeWidth={1.5}
                    className="mx-auto size-5 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[12px] font-medium text-[var(--muted-foreground)]">
                    No outreach yet. Email {candidate.firstName} or log a call.
                  </p>
                </div>
              )}
            </section>

            <section aria-labelledby="notes-heading" className="border-t border-[color:var(--border)] pt-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 id="notes-heading" className="text-sm font-semibold text-[var(--foreground)]">
                    Private notes
                  </h3>
                  <p className="mt-0.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                    Only you can see these notes. They stay with the candidate profile.
                  </p>
                </div>
                <Badge variant="soft">{candidate.notes.length}</Badge>
              </div>

              <form onSubmit={submitNote} className="mt-4">
                <Field>
                  <FieldLabel htmlFor={noteFieldId}>Add a note</FieldLabel>
                  <Textarea
                    id={noteFieldId}
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    maxLength={2000}
                    rows={3}
                    placeholder="Share an observation, a follow-up, or a reason for the next step…"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <FieldDescription>{noteDraft.length} / 2000</FieldDescription>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      className={CLAY_PRIMARY}
                      disabled={!noteDraft.trim()}
                    >
                      Add note
                    </Button>
                  </div>
                </Field>
              </form>

              {candidate.notes.length > 0 ? (
                <ol className="mt-4 flex flex-col gap-2.5">
                  {candidate.notes.map((note) => (
                    <li
                      key={note.id}
                      className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3.5 py-3 shadow-[var(--neu-shadow-inset-sm)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-medium text-[var(--muted-foreground)]">
                          <span className="flex size-[18px] items-center justify-center rounded-full bg-[var(--neu-surface-soft)] text-[8px] font-bold text-[var(--foreground)]">
                            {REVIEWER.initials}
                          </span>
                          <span className="font-semibold text-[var(--foreground)]">You</span>
                          <span aria-hidden="true">·</span>
                          <time dateTime={note.createdAt}>{formatDateTime(note.createdAt)}</time>
                        </p>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete note"
                          onClick={() => onDeleteNote(candidate.id, note.id)}
                          className="size-7 shrink-0 text-[var(--muted-foreground)] hover:text-[var(--neu-error-text)] [--button-icon-size:0.875rem]"
                        >
                          <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden="true" />
                        </Button>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-[12.5px] leading-5 text-[var(--foreground)]/90">
                        {note.content}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="mt-4 rounded-[var(--neu-radius-control)] border border-dashed border-[color:var(--border)] px-4 py-5 text-center">
                  <HugeiconsIcon
                    icon={Note01Icon}
                    strokeWidth={1.5}
                    className="mx-auto size-5 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[12px] font-medium text-[var(--muted-foreground)]">
                    No notes yet. Add the first private note for {candidate.firstName}.
                  </p>
                </div>
              )}
            </section>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog
        open={outreachOpen}
        onOpenChange={(open) => {
          setOutreachOpen(open)
          if (!open) {
            setOutreachChannel('EMAIL')
            setOutreachSummary('')
          }
        }}
      >
        <DialogContent className="max-w-md">
          <form onSubmit={submitOutreach} className="flex min-w-0 flex-col gap-5">
            <DialogTitle>Log outreach</DialogTitle>
            <DialogDescription>
              Record a call, email, or conversation with {name}. This stays private to your hiring
              team.
            </DialogDescription>

            <Field>
              <FieldLabel htmlFor={channelFieldId}>Channel</FieldLabel>
              <Select
                id={channelFieldId}
                value={outreachChannel}
                onChange={(event) => setOutreachChannel(event.target.value as OutreachChannel)}
              >
                {(Object.keys(OUTREACH_CHANNEL_LABEL) as OutreachChannel[]).map((channel) => (
                  <SelectItem key={channel} value={channel}>
                    {OUTREACH_CHANNEL_LABEL[channel]}
                  </SelectItem>
                ))}
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor={outreachFieldId}>What happened?</FieldLabel>
              <Textarea
                id={outreachFieldId}
                value={outreachSummary}
                onChange={(event) => setOutreachSummary(event.target.value)}
                maxLength={500}
                rows={4}
                placeholder="e.g. Shared the role scope and asked about availability next week."
              />
              <FieldDescription>{outreachSummary.length} / 500</FieldDescription>
            </Field>

            <DialogFooter>
              <Button variant="soft" type="button" onClick={() => setOutreachOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className={CLAY_PRIMARY}
                disabled={!outreachSummary.trim()}
              >
                Log outreach
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function buildEmailHref(candidate: TalentCandidate) {
  const company = EMPLOYER.company.shortName
  const subject = `A conversation about roles at ${company}`
  const body = `Hi ${candidate.firstName},\n\nI came across your profile and thought you might be a good fit for our team at ${company}. Would you be open to a short conversation?\n\nBest,\n${REVIEWER.name}`
  return `mailto:${candidate.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function availableFromLabel(candidate: TalentCandidate) {
  if (candidate.availableFrom) return formatDate(candidate.availableFrom)
  if (candidate.availability === 'AVAILABLE_NOW') return 'Now'
  return 'Not shared'
}

function SectionHeading({
  id,
  icon,
  children,
}: {
  id: string
  icon: typeof UserIcon
  children: React.ReactNode
}) {
  return (
    <h3
      id={id}
      className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]"
    >
      <HugeiconsIcon icon={icon} strokeWidth={1.8} className="size-3.5" aria-hidden="true" />
      {children}
    </h3>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3 py-2.5 shadow-[var(--neu-shadow-inset-sm)]">
      <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
        {label}
      </dt>
      <dd className="mt-1 text-[12px] font-semibold leading-5 text-[var(--foreground)]">{value}</dd>
    </div>
  )
}

function SkillRow({ skill }: { skill: CandidateSkill }) {
  return (
    <li className="flex min-w-0 items-center justify-between gap-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3 py-2 shadow-[var(--neu-shadow-inset-sm)]">
      <span className="truncate text-[12px] font-semibold text-[var(--foreground)]">
        {skill.name}
      </span>
      <span className="shrink-0 text-[10px] font-medium tabular-nums text-[var(--muted-foreground)]">
        {PROFICIENCY_LABEL[skill.proficiency]} · {skill.years} yrs
      </span>
    </li>
  )
}
