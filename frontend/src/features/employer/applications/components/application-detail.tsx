import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  Call02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  File01Icon,
  GithubIcon,
  GlobalIcon,
  GraduationScrollIcon,
  Linkedin01Icon,
  Location01Icon,
  Mail01Icon,
  Note01Icon,
  SparklesIcon,
  StarIcon,
  UserIcon,
} from '@hugeicons/core-free-icons'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonClassName } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { ApplicationStatus, EmployerApplication, ResumeSkill } from '../data'
import {
  AI_SHORTLIST_STATUS_LABEL,
  APPLICATION_STATUS_LABEL,
  APPLICATION_STATUS_TONE,
  EMPLOYMENT_TYPE_LABEL,
  NEXT_STATUS,
  PROFICIENCY_LABEL,
  REVIEWER,
  WORK_MODE_LABEL,
  canReject,
  candidateLocation,
  formatDate,
  formatDateTime,
  formatEducationRange,
  formatSalary,
  formatWorkLocation,
  formatWorkRange,
  fullName,
  initials,
} from '../data'
import { AiScoreRing } from './ai-score'

const CLAY_PRIMARY =
  'border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]'

interface ApplicationDetailProps {
  application: EmployerApplication
  onStatusChange: (applicationId: number, status: ApplicationStatus) => void
  onToggleStar: (applicationId: number) => void
  onAddNote: (applicationId: number, content: string) => void
  onDeleteNote: (applicationId: number, noteId: number) => void
}

const SCREENING_COPY: Record<string, string> = {
  AUTO_SHORTLISTED:
    'The screening pass found a strong match with the role requirements. Read the profile before deciding.',
  REVIEW_RECOMMENDED:
    'The screening pass suggests a closer read. The match is promising but needs a human judgment call.',
  PENDING_REVIEW:
    'The screening pass found a mixed match. Weigh the resume against the role before moving the candidate.',
  LOW_MATCH:
    'The screening pass found a weak match with the role requirements. That is a signal, not a decision.',
  NOT_SCREENED: 'No screening pass has run on this application yet.',
}

/** The application review pane shared by the desktop split view and mobile sheet. */
export function ApplicationDetail({
  application,
  onStatusChange,
  onToggleStar,
  onAddNote,
  onDeleteNote,
}: ApplicationDetailProps) {
  const [rejectOpen, setRejectOpen] = React.useState(false)
  const [noteDraft, setNoteDraft] = React.useState('')
  const noteFieldId = React.useId()

  const name = fullName(application.candidate)
  const next = NEXT_STATUS[application.status]
  const canRejectApplication = canReject(application.status)
  const statusLabel = APPLICATION_STATUS_LABEL[application.status]
  const location = candidateLocation(application)

  const linkItems = [
    {
      label: 'LinkedIn',
      href: application.resume.personalInfo.linkedInUrl,
      icon: Linkedin01Icon,
    },
    {
      label: 'GitHub',
      href: application.resume.personalInfo.githubUrl,
      icon: GithubIcon,
    },
    {
      label: 'Portfolio',
      href: application.resume.personalInfo.portfolioUrl,
      icon: GlobalIcon,
    },
  ].filter((link) => Boolean(link.href))

  function submitNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = noteDraft.trim()
    if (!content) return
    onAddNote(application.id, content)
    setNoteDraft('')
  }

  return (
    <div className="flex min-w-0 flex-col">
      <header className="border-b border-[color:var(--border)] px-5 pb-5 pt-5 md:px-6">
        <div className="flex items-start gap-3.5">
          <Avatar size="lg" className="mt-0.5 size-14 shrink-0 text-lg">
            <AvatarFallback>{initials(application.candidate)}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="min-w-0 text-xl font-semibold leading-7 tracking-[-0.025em] text-[var(--foreground)]">
                {name}
              </h2>
              <Badge variant={APPLICATION_STATUS_TONE[application.status]}>{statusLabel}</Badge>
              {application.isStarred ? <Badge variant="soft">Starred</Badge> : null}
            </div>

            <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
              {application.resume.personalInfo.headline}
            </p>

            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-medium text-[var(--muted-foreground)]">
              <HugeiconsIcon
                icon={Briefcase01Icon}
                strokeWidth={1.7}
                className="size-3.5"
                aria-hidden="true"
              />
              <span>{application.job.title}</span>
              <span aria-hidden="true">·</span>
              <span>{EMPLOYMENT_TYPE_LABEL[application.job.employmentType]}</span>
              <span aria-hidden="true">·</span>
              <span>{WORK_MODE_LABEL[application.job.workMode]}</span>
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
              <a
                href={`mailto:${application.candidate.email}`}
                className="inline-flex min-w-0 items-center gap-1.5 transition-colors hover:text-[var(--foreground)] hover:underline"
              >
                <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                <span className="truncate">{application.candidate.email}</span>
              </a>
              {application.candidate.phoneNumber ? (
                <a
                  href={`tel:${application.candidate.phoneNumber.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--foreground)] hover:underline"
                >
                  <HugeiconsIcon icon={Call02Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                  {application.candidate.phoneNumber}
                </a>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={Location01Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                {location}
              </span>
            </div>
          </div>

          <Button
            variant="soft"
            size="icon"
            aria-label={application.isStarred ? 'Remove star from candidate' : 'Star candidate'}
            aria-pressed={application.isStarred}
            onClick={() => onToggleStar(application.id)}
            className={cn(
              'shrink-0',
              application.isStarred && 'text-[var(--primary)] shadow-[var(--neu-shadow-inset)]',
            )}
          >
            <HugeiconsIcon
              icon={StarIcon}
              strokeWidth={application.isStarred ? 2.2 : 1.8}
              aria-hidden="true"
            />
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {next ? (
            <Button
              variant="primary"
              onClick={() => onStatusChange(application.id, next.status)}
              className={CLAY_PRIMARY}
            >
              {next.label}
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" />
            </Button>
          ) : (
            <TerminalStatus application={application} />
          )}

          {canRejectApplication ? (
            <Button variant="destructive" onClick={() => setRejectOpen(true)}>
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.9} aria-hidden="true" />
              Reject
            </Button>
          ) : null}

          <a
            href={`mailto:${application.candidate.email}?subject=${encodeURIComponent(`Your application for ${application.job.title}`)}`}
            className={buttonClassName({ variant: 'ghost', size: 'sm' })}
          >
            <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.8} aria-hidden="true" />
            Email candidate
          </a>

          <span className="ms-auto text-[10.5px] text-[var(--muted-foreground)]">
            Updated {formatDateTime(application.updatedAt)}
          </span>
        </div>

        {application.withdrawal ? (
          <div className="mt-3 rounded-[var(--neu-radius-control)] border border-[color:var(--border)] bg-[var(--neu-surface-low)] px-3 py-2 text-[11.5px] leading-relaxed text-[var(--muted-foreground)]">
            <span className="font-semibold text-[var(--foreground)]">Candidate withdrew</span>{' '}
            {formatDateTime(application.withdrawal.withdrawnAt)}
            {application.withdrawal.withdrawnReason
              ? ` — ${application.withdrawal.withdrawnReason}.`
              : '.'}
          </div>
        ) : null}
      </header>

      <Tabs defaultValue="overview" className="gap-0">
        <div className="border-b border-[color:var(--border)] px-5 py-3.5 md:px-6">
          <TabsList className="w-full">
            <TabsTrigger value="overview" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={UserIcon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Overview
            </TabsTrigger>
            <TabsTrigger value="resume" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={File01Icon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Resume
            </TabsTrigger>
            <TabsTrigger value="notes" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={Note01Icon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Notes
              {application.notes.length > 0 ? (
                <span className="rounded-full bg-[var(--foreground)]/8 px-1.5 py-0.5 text-[9px] font-bold leading-none tabular-nums">
                  {application.notes.length}
                </span>
              ) : null}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-6">
            <ScreeningCard application={application} />

            <section aria-labelledby="profile-heading">
              <SectionHeading id="profile-heading" icon={UserIcon}>
                Profile
              </SectionHeading>
              <p className="mt-2.5 text-[13px] leading-6 text-[var(--foreground)]/90">
                {application.resume.summary}
              </p>
            </section>

            <section aria-labelledby="facts-heading">
              <SectionHeading id="facts-heading" icon={Calendar03Icon}>
                Application details
              </SectionHeading>
              <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <Fact label="Applied" value={formatDateTime(application.appliedAt)} />
                <Fact label="Expected salary" value={`${formatSalary(application.expectedSalary)}/yr`} />
                <Fact label="Available from" value={formatDate(application.availableFrom)} />
                <Fact
                  label="Role"
                  value={`${application.job.title} · ${EMPLOYMENT_TYPE_LABEL[application.job.employmentType]}`}
                />
              </dl>
            </section>

            <section aria-labelledby="cover-letter-heading">
              <SectionHeading id="cover-letter-heading" icon={File01Icon}>
                Cover letter
              </SectionHeading>
              {application.coverLetter ? (
                <blockquote className="mt-3 border-s-2 border-[var(--primary)] ps-4 text-[13px] leading-6 text-[var(--foreground)]/90">
                  {application.coverLetter}
                </blockquote>
              ) : (
                <p className="mt-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3.5 py-3 text-[12.5px] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset-sm)]">
                  No cover letter was provided.
                </p>
              )}
            </section>

            <section aria-labelledby="skills-heading">
              <SectionHeading id="skills-heading" icon={SparklesIcon}>
                Skills
              </SectionHeading>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {application.resume.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-full border border-[color:var(--border)] bg-[var(--neu-surface-low)] px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground)]"
                  >
                    {skill.skillName}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="resume" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-7">
            <section aria-labelledby="experience-heading">
              <SectionHeading id="experience-heading" icon={Briefcase01Icon}>
                Experience
              </SectionHeading>
              <ol className="mt-4 flex flex-col gap-5 border-s border-[color:var(--border)] ps-4">
                {application.resume.workExperiences.map((work) => (
                  <li key={work.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -start-[1.32rem] top-1.5 size-2.5 rounded-full border border-[var(--primary)] bg-[var(--neu-surface)]"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-[13px] font-semibold leading-5 text-[var(--foreground)]">
                        {work.position}
                      </p>
                      <p className="text-[10.5px] font-medium tabular-nums text-[var(--muted-foreground)]">
                        {formatWorkRange(work)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[var(--muted-foreground)]">
                      {work.companyName} · {EMPLOYMENT_TYPE_LABEL[work.employmentType]} ·{' '}
                      {formatWorkLocation(work)}
                    </p>
                    <p className="mt-2 text-[12.5px] leading-5 text-[var(--foreground)]/80">
                      {work.description}
                    </p>
                    {work.technologies.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {work.technologies.map((technology) => (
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
                {application.resume.educations.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3.5 py-3 shadow-[var(--neu-shadow-inset-sm)]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-[13px] font-semibold text-[var(--foreground)]">
                        {entry.degree}
                      </p>
                      <p className="text-[10.5px] font-medium tabular-nums text-[var(--muted-foreground)]">
                        {formatEducationRange(entry)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[var(--muted-foreground)]">
                      {entry.institutionName}
                      {entry.fieldOfStudy ? ` · ${entry.fieldOfStudy}` : ''}
                      {entry.grade ? ` · ${entry.grade}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="resume-skills-heading">
              <SectionHeading id="resume-skills-heading" icon={SparklesIcon}>
                Skills
              </SectionHeading>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {application.resume.skills.map((skill) => (
                  <SkillRow key={skill.id} skill={skill} />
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

        <TabsContent value="notes" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Private notes</h3>
                <p className="mt-0.5 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
                  Only you can see these notes. They stay with the application.
                </p>
              </div>
              <Badge variant="soft">{application.notes.length}</Badge>
            </div>

            <form onSubmit={submitNote}>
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

            {application.notes.length > 0 ? (
              <ol className="flex flex-col gap-2.5">
                {application.notes.map((note) => (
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
                        onClick={() => onDeleteNote(application.id, note.id)}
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
              <div className="rounded-[var(--neu-radius-control)] border border-dashed border-[color:var(--border)] px-4 py-5 text-center">
                <HugeiconsIcon
                  icon={Note01Icon}
                  strokeWidth={1.5}
                  className="mx-auto size-5 text-[var(--muted-foreground)]"
                  aria-hidden="true"
                />
                <p className="mt-2 text-[12px] font-medium text-[var(--muted-foreground)]">
                  No notes yet. Add the first private note for this candidate.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <AlertDialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Reject {name}’s application?</AlertDialogTitle>
          <AlertDialogDescription>
            This moves the application for {application.job.title} to rejected and closes it from the
            active pipeline. The decision is final.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel render={<Button variant="soft" />}>Keep application</AlertDialogCancel>
            <AlertDialogAction onClick={() => onStatusChange(application.id, 'REJECTED')}>
              Reject application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function ScreeningCard({ application }: { application: EmployerApplication }) {
  const score = application.screening.aiScore
  const status = application.screening.aiShortListStatus

  return (
    <section
      aria-label="AI screening snapshot"
      className="rounded-[var(--neu-radius-control)] border border-[color:var(--border)] bg-[var(--neu-surface-soft)] p-4"
    >
      <div className="flex flex-wrap items-center gap-4">
        <AiScoreRing screening={application.screening} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.8} className="size-3.5" aria-hidden="true" />
            AI screening snapshot
          </p>
          <p className="mt-1.5 text-sm font-semibold text-[var(--foreground)]">
            {AI_SHORTLIST_STATUS_LABEL[status]}
            {score !== null ? ` · ${score}/100` : ''}
          </p>
          <p className="mt-1 text-[11.5px] leading-5 text-[var(--muted-foreground)]">
            {SCREENING_COPY[status]}
          </p>
        </div>
      </div>
      <p className="mt-3 border-t border-[color:var(--border)] pt-2 text-[10px] leading-4 text-[var(--muted-foreground)]">
        Screening is advisory only. The decision stays with your hiring team.
      </p>
    </section>
  )
}

function TerminalStatus({ application }: { application: EmployerApplication }) {
  if (application.status === 'HIRED') {
    return (
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-success-text)]">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} strokeWidth={1.8} className="size-4" aria-hidden="true" />
        Hired {formatDateTime(application.updatedAt)}
      </p>
    )
  }

  if (application.status === 'REJECTED') {
    return (
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-error-text)]">
        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} className="size-4" aria-hidden="true" />
        Rejected {formatDateTime(application.updatedAt)}
      </p>
    )
  }

  return (
    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)]">
      <HugeiconsIcon icon={Cancel01Icon} strokeWidth={1.8} className="size-4" aria-hidden="true" />
      Withdrawn by candidate
    </p>
  )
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

function SkillRow({ skill }: { skill: ResumeSkill }) {
  return (
    <li className="flex min-w-0 items-center justify-between gap-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3 py-2 shadow-[var(--neu-shadow-inset-sm)]">
      <span className="truncate text-[12px] font-semibold text-[var(--foreground)]">
        {skill.skillName}
      </span>
      <span className="shrink-0 text-[10px] font-medium tabular-nums text-[var(--muted-foreground)]">
        {PROFICIENCY_LABEL[skill.proficiencyLevel]} · {skill.yearsOfExperience} yrs
      </span>
    </li>
  )
}
