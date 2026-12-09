import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  GraduationScrollIcon,
  Location01Icon,
  Mail01Icon,
  Note01Icon,
  PauseIcon,
  RefreshIcon,
  SparklesIcon,
  Target02Icon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonClassName } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import type { EmployerApplication } from '../../applications/data'
import {
  APPLICATION_STATUS_LABEL,
  APPLICATION_STATUS_TONE,
  EMPLOYMENT_TYPE_LABEL,
  PROFICIENCY_LABEL,
  REVIEWER,
  WORK_MODE_LABEL,
  candidateLocation,
  formatDate,
  formatDateTime,
  formatEducationRange,
  formatSalary,
  formatShortDate,
  formatWorkRange,
  initials,
} from '../../applications/data'
import type {
  ScreeningDimension,
  ScreeningRecord,
  ScreeningReviewDecision,
  ScreeningRubric,
} from '../data'
import {
  SCREENING_DIMENSION_LABEL,
  SCREENING_DIMENSIONS,
  PENDING_THRESHOLD,
  REVIEW_THRESHOLD,
  SCREENING_REVIEW_DECISION_LABEL,
  applicationName,
  buildEvidence,
  formatSkillDepth,
  screeningNarrative,
} from '../data'
import { MatchScoreMark, ScreeningStatusPill } from './screening-score'

const CLAY_PRIMARY =
  'border-transparent [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]'

const SIGNAL_BAR_CLASS: Record<ScreeningDimension, string> = {
  skills: 'bg-[var(--primary)]',
  experience: 'bg-[color:var(--success)]',
  education: 'bg-[var(--muted-foreground)]',
}

interface ScreeningDetailProps {
  application: EmployerApplication
  record: ScreeningRecord
  rubric: ScreeningRubric
  dirty: boolean
  idPrefix: string
  onScreen: (applicationId: number) => void
  onDecision: (applicationId: number, decision: ScreeningReviewDecision | null) => void
}

/**
 * One candidate's screening read. The same pane is used in the desktop split
 * view and in the mobile sheet, so the score explanation, resume preview, and
 * review call stay in one scrollable surface.
 */
export function ScreeningDetail({
  application,
  record,
  rubric,
  dirty,
  idPrefix,
  onScreen,
  onDecision,
}: ScreeningDetailProps) {
  const evidence = React.useMemo(
    () => buildEvidence(application, rubric),
    [application, rubric],
  )
  const narrative = screeningNarrative(record, evidence, rubric)
  const signals = record.signals ?? evidence.rawSignals
  const previewOnly = record.score === null
  const name = applicationName(application)
  const emailHref = buildEmailHref(application)
  const applicationsHref = `/employer/applications?job=${application.job.id}&application=${application.id}`
  const prefixId = (value: string) => `${idPrefix}${value}`

  return (
    <div className="flex min-w-0 flex-col">
      <header className="border-b border-[color:var(--border)] px-5 pb-5 pt-5 md:px-6">
        <div className="flex flex-wrap items-start gap-3.5">
          <Avatar size="lg" className="mt-0.5 size-14 shrink-0 text-lg">
            <AvatarFallback>{initials(application.candidate)}</AvatarFallback>
          </Avatar>

          <div className="min-w-[11rem] flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="min-w-0 text-xl font-semibold leading-7 tracking-[-0.025em] text-[var(--foreground)]">
                {name}
              </h2>
              <ScreeningStatusPill status={record.status} />
              <Badge variant={APPLICATION_STATUS_TONE[application.status]}>
                {APPLICATION_STATUS_LABEL[application.status]}
              </Badge>
              {record.decision ? (
                <Badge variant="outline">
                  Your call: {SCREENING_REVIEW_DECISION_LABEL[record.decision]}
                </Badge>
              ) : null}
              <span className="sm:hidden">
                <MatchScoreMark score={record.score} status={record.status} />
              </span>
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
                href={emailHref}
                className="inline-flex min-w-0 items-center gap-1.5 transition-colors hover:text-[var(--foreground)] hover:underline"
              >
                <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                <span className="truncate">{application.candidate.email}</span>
              </a>
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={Location01Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                {candidateLocation(application)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={Calendar03Icon} strokeWidth={1.7} className="size-3.5" aria-hidden="true" />
                Applied {formatShortDate(application.appliedAt)}
              </span>
            </div>
          </div>

          <div className="hidden sm:block">
            <MatchScoreMark score={record.score} status={record.status} size="lg" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a href={emailHref} className={buttonClassName({ variant: 'soft' })}>
            <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.8} aria-hidden="true" />
            Email candidate
          </a>
          <Link to={applicationsHref} className={buttonClassName({ variant: 'ghost' })}>
            Open application
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} aria-hidden="true" />
          </Link>
          {previewOnly || dirty ? (
            <Button
              variant="primary"
              onClick={() => onScreen(application.id)}
              className={CLAY_PRIMARY}
            >
              <HugeiconsIcon icon={RefreshIcon} strokeWidth={1.9} aria-hidden="true" />
              {previewOnly ? 'Screen this application' : 'Re-screen this one'}
            </Button>
          ) : null}
          <span className="ms-auto text-[10.5px] text-[var(--muted-foreground)]">
            {record.screenedAt
              ? `Last screened ${formatDateTime(record.screenedAt)}`
              : 'Waiting for a first pass'}
          </span>
        </div>

        {dirty && record.score !== null ? (
          <div className="mt-3 flex items-start gap-2 rounded-[var(--neu-radius-control)] border border-[color:var(--primary)]/20 bg-[var(--primary)]/8 px-3 py-2 text-[11.5px] leading-5 text-[var(--neu-accent-ink)]">
            <HugeiconsIcon
              icon={Alert02Icon}
              strokeWidth={1.8}
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>
              The rubric changed after this score was produced. The explanation below is a preview;
              run screening to refresh the score.
            </span>
          </div>
        ) : null}
      </header>

      <Tabs defaultValue="match" className="gap-0">
        <div className="border-b border-[color:var(--border)] px-5 py-3.5 md:px-6">
          <TabsList className="w-full">
            <TabsTrigger value="match" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={SparklesIcon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Match read
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-1 px-3 sm:gap-1.5 sm:px-4">
              <HugeiconsIcon
                icon={UserIcon}
                strokeWidth={1.8}
                className="hidden sm:block"
                aria-hidden="true"
              />
              Candidate
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="match" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-7">
            <section aria-labelledby={prefixId('screening-read-heading')}>
              <SectionHeading id={prefixId('screening-read-heading')} icon={SparklesIcon}>
                The read
              </SectionHeading>
              <div className="mt-2.5 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3.5 py-3 shadow-[var(--neu-shadow-inset-sm)]">
                <p className="text-[13px] leading-6 text-[var(--foreground)]/90">{narrative}</p>
                <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[var(--muted-foreground)]">
                  <HugeiconsIcon
                    icon={Target02Icon}
                    strokeWidth={1.7}
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  Auto-shortlist line: {rubric.autoShortlistThreshold} · review line:{' '}
                  {REVIEW_THRESHOLD} · low match below {PENDING_THRESHOLD}
                </p>
              </div>
            </section>

            {previewOnly ? (
              <div className="flex flex-wrap items-center gap-3 rounded-[var(--neu-radius-control)] border border-dashed border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-3.5 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--neu-surface)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]">
                  <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.7} className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-[var(--foreground)]">
                    This application has no score yet
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-[var(--muted-foreground)]">
                    The evidence below is a preview of what the current rubric will weigh.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className={CLAY_PRIMARY}
                  onClick={() => onScreen(application.id)}
                >
                  <HugeiconsIcon icon={RefreshIcon} strokeWidth={1.9} aria-hidden="true" />
                  Run first pass
                </Button>
              </div>
            ) : null}

            <section aria-labelledby={prefixId('screening-signals-heading')}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <SectionHeading id={prefixId('screening-signals-heading')} icon={Target02Icon}>
                  {previewOnly ? 'Evidence preview' : 'Evidence mix'}
                </SectionHeading>
                <span className="text-[10px] text-[var(--muted-foreground)]">
                  {previewOnly
                    ? 'Not scored yet'
                    : dirty
                      ? 'Last run mix'
                      : 'Weighted by this rubric'}
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-3.5">
                {SCREENING_DIMENSIONS.map((dimension) => {
                  const value = signals[dimension]
                  const weight = rubric.weights[dimension]
                  return (
                    <div key={dimension}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[11.5px] font-semibold text-[var(--foreground)]">
                          {SCREENING_DIMENSION_LABEL[dimension]}
                        </span>
                        <span className="flex items-baseline gap-1.5 text-[10.5px] tabular-nums text-[var(--muted-foreground)]">
                          <span>{weight}% weight</span>
                          <span className="text-[12px] font-bold text-[var(--foreground)]">
                            {value}
                          </span>
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--neu-surface)] shadow-[var(--neu-shadow-inset-sm)]"
                        role="meter"
                        aria-label={`${SCREENING_DIMENSION_LABEL[dimension]} evidence`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={value}
                      >
                        <span
                          className={cn('block h-full rounded-full', SIGNAL_BAR_CLASS[dimension])}
                          style={{ width: `${value}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section aria-labelledby={prefixId('screening-must-haves-heading')}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <SectionHeading id={prefixId('screening-must-haves-heading')} icon={CheckmarkCircle02Icon}>
                  Must-have coverage
                </SectionHeading>
                <span className="text-[10px] tabular-nums text-[var(--muted-foreground)]">
                  {evidence.matchedSkills.length} / {rubric.requiredSkills.length} matched
                </span>
              </div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {rubric.requiredSkills.map((skill) => {
                  const match = evidence.matchedSkills.find((entry) => entry.required === skill)
                  return (
                    <li
                      key={skill}
                      className={cn(
                        'flex min-w-0 items-start gap-2 rounded-[var(--neu-radius-control)] px-3 py-2.5 shadow-[var(--neu-shadow-inset-sm)]',
                        match
                          ? 'bg-[var(--neu-surface)]'
                          : 'border border-dashed border-[color:var(--border)] bg-transparent',
                      )}
                    >
                      <HugeiconsIcon
                        icon={match ? CheckmarkCircle02Icon : Alert02Icon}
                        strokeWidth={1.8}
                        className={cn(
                          'mt-0.5 size-4 shrink-0',
                          match
                            ? 'text-[var(--neu-success-text)]'
                            : 'text-[var(--muted-foreground)]',
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block text-[12px] font-semibold leading-5 text-[var(--foreground)]">
                          {skill}
                        </span>
                        <span className="block text-[10.5px] leading-4 text-[var(--muted-foreground)]">
                          {match
                            ? `Matched as ${match.matchedAs} · ${formatSkillDepth(match)}`
                            : 'No matching skill on the resume.'}
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>

              {rubric.preferredSkills.length > 0 ? (
                <div className="mt-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[var(--muted-foreground)]">
                    Preferred
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {rubric.preferredSkills.map((skill) => {
                      const matched = evidence.matchedPreferred.some(
                        (entry) => entry.required === skill,
                      )
                      return (
                        <span
                          key={skill}
                          className={cn(
                            'rounded-[var(--neu-radius-small)] border px-2 py-1 text-[10.5px] font-semibold',
                            matched
                              ? 'border-[color:var(--success)]/25 bg-[color:var(--success)]/10 text-[var(--neu-success-text)]'
                              : 'border-[color:var(--border)] bg-[var(--neu-surface-low)] text-[var(--muted-foreground)]',
                          )}
                        >
                          {skill}
                        </span>
                      )
                    })}
                  </div>
                </div>
              ) : null}
            </section>

            <div className="grid gap-3 sm:grid-cols-2">
              <EvidenceList
                title="What supports the score"
                items={evidence.strengths}
                tone="positive"
                icon={ThumbsUpIcon}
              />
              <EvidenceList
                title="What needs a human read"
                items={evidence.watchouts}
                tone="caution"
                icon={Alert02Icon}
              />
            </div>

            <ReviewCall
              record={record}
              application={application}
              headingId={prefixId('screening-call-heading')}
              onDecision={onDecision}
            />
          </div>
        </TabsContent>

        <TabsContent value="profile" className="px-5 pb-7 pt-5 md:px-6">
          <div className="flex flex-col gap-7">
            <section aria-labelledby={prefixId('profile-summary-heading')}>
              <SectionHeading id={prefixId('profile-summary-heading')} icon={UserIcon}>
                Profile
              </SectionHeading>
              <p className="mt-2.5 text-[13px] leading-6 text-[var(--foreground)]/90">
                {application.resume.summary}
              </p>
            </section>

            <section aria-labelledby={prefixId('profile-facts-heading')}>
              <SectionHeading id={prefixId('profile-facts-heading')} icon={Calendar03Icon}>
                At a glance
              </SectionHeading>
              <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <Fact label="Role" value={application.job.title} />
                <Fact label="Pipeline status" value={APPLICATION_STATUS_LABEL[application.status]} />
                <Fact label="Applied" value={formatShortDate(application.appliedAt)} />
                <Fact label="Location" value={candidateLocation(application)} />
                <Fact label="Expected salary" value={`${formatSalary(application.expectedSalary)}/yr`} />
                <Fact label="Available from" value={formatDate(application.availableFrom)} />
              </dl>
            </section>

            <section aria-labelledby={prefixId('profile-experience-heading')}>
              <SectionHeading id={prefixId('profile-experience-heading')} icon={Briefcase01Icon}>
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
                      {work.companyName}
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

            <section aria-labelledby={prefixId('profile-education-heading')}>
              <SectionHeading id={prefixId('profile-education-heading')} icon={GraduationScrollIcon}>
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
                        {entry.degree} · {entry.fieldOfStudy}
                      </p>
                      <p className="text-[10.5px] font-medium tabular-nums text-[var(--muted-foreground)]">
                        {formatEducationRange(entry)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[var(--muted-foreground)]">
                      {entry.institutionName}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby={prefixId('profile-skills-heading')}>
              <SectionHeading id={prefixId('profile-skills-heading')} icon={SparklesIcon}>
                Skills
              </SectionHeading>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {application.resume.skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] px-3 py-2 shadow-[var(--neu-shadow-inset-sm)]"
                  >
                    <span className="truncate text-[12px] font-semibold text-[var(--foreground)]">
                      {skill.skillName}
                    </span>
                    <span className="shrink-0 text-[10px] font-medium tabular-nums text-[var(--muted-foreground)]">
                      {PROFICIENCY_LABEL[skill.proficiencyLevel]} · {skill.yearsOfExperience} yrs
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {application.coverLetter ? (
              <section aria-labelledby={prefixId('profile-letter-heading')}>
                <SectionHeading id={prefixId('profile-letter-heading')} icon={Note01Icon}>
                  Cover letter
                </SectionHeading>
                <p className="mt-2.5 whitespace-pre-wrap text-[12.5px] leading-6 text-[var(--foreground)]/80">
                  {application.coverLetter}
                </p>
              </section>
            ) : null}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ReviewCall({
  record,
  application,
  headingId,
  onDecision,
}: {
  record: ScreeningRecord
  application: EmployerApplication
  headingId: string
  onDecision: (applicationId: number, decision: ScreeningReviewDecision | null) => void
}) {
  const call = record.decision
  const callTone =
    call === 'SHORTLIST'
      ? 'border-[color:var(--success)]/25 bg-[color:var(--success)]/10 text-[var(--neu-success-text)]'
      : call === 'DISMISS'
        ? 'border-[color:var(--destructive)]/25 bg-[color:var(--destructive)]/10 text-[var(--neu-error-text)]'
        : 'border-[color:var(--border)] bg-[var(--neu-surface-low)] text-[var(--muted-foreground)]'

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-[var(--neu-radius-control)] border border-[color:var(--border)] bg-[var(--neu-surface-soft)] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <SectionHeading id={headingId} icon={PauseIcon}>
            Your call
          </SectionHeading>
          <p className="mt-1.5 max-w-md text-[11.5px] leading-5 text-[var(--muted-foreground)]">
            Record what you want to do with the model’s suggestion. This stays local to the
            screening demo; open the application to move the actual pipeline.
          </p>
        </div>
        {call ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold',
              callTone,
            )}
          >
            <HugeiconsIcon
              icon={call === 'SHORTLIST' ? CheckmarkCircle02Icon : call === 'DISMISS' ? ThumbsDownIcon : Clock01Icon}
              strokeWidth={1.9}
              className="size-3"
              aria-hidden="true"
            />
            {SCREENING_REVIEW_DECISION_LABEL[call]}
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          className={cn(CLAY_PRIMARY, call === 'SHORTLIST' && 'ring-2 ring-[var(--primary)]/30')}
          aria-pressed={call === 'SHORTLIST'}
          onClick={() => onDecision(application.id, 'SHORTLIST')}
        >
          <HugeiconsIcon icon={ThumbsUpIcon} strokeWidth={1.8} aria-hidden="true" />
          Shortlist
        </Button>
        <Button
          variant={call === 'HOLD' ? 'primary' : 'soft'}
          size="sm"
          aria-pressed={call === 'HOLD'}
          onClick={() => onDecision(application.id, 'HOLD')}
        >
          <HugeiconsIcon icon={PauseIcon} strokeWidth={1.8} aria-hidden="true" />
          Hold for now
        </Button>
        <Button
          variant="destructive"
          size="sm"
          aria-pressed={call === 'DISMISS'}
          onClick={() => onDecision(application.id, 'DISMISS')}
          className={cn(call === 'DISMISS' && 'shadow-[var(--neu-shadow-inset)]')}
        >
          <HugeiconsIcon icon={ThumbsDownIcon} strokeWidth={1.8} aria-hidden="true" />
          Not a fit
        </Button>
        {call ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDecision(application.id, null)}
            className="text-[11px]"
          >
            Clear call
          </Button>
        ) : null}
      </div>

      {record.decidedAt ? (
        <p className="mt-2 text-[10.5px] text-[var(--muted-foreground)]">
          Recorded {formatDateTime(record.decidedAt)}.
        </p>
      ) : null}
    </section>
  )
}

function EvidenceList({
  title,
  items,
  tone,
  icon,
}: {
  title: string
  items: string[]
  tone: 'positive' | 'caution'
  icon: typeof ThumbsUpIcon
}) {
  return (
    <section className="rounded-[var(--neu-radius-control)] border border-[color:var(--border)] bg-[var(--neu-surface-soft)] p-3.5">
      <h3 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-[var(--muted-foreground)]">
        <HugeiconsIcon
          icon={icon}
          strokeWidth={1.8}
          className={cn(
            'size-3.5',
            tone === 'positive'
              ? 'text-[var(--neu-success-text)]'
              : 'text-[var(--neu-error-text)]',
          )}
          aria-hidden="true"
        />
        {title}
      </h3>
      <ul className="mt-2 flex flex-col gap-1.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-1.5 text-[11.5px] leading-5 text-[var(--foreground)]/85">
            <span
              aria-hidden="true"
              className={cn(
                'mt-[0.45rem] size-1 shrink-0 rounded-full',
                tone === 'positive'
                  ? 'bg-[color:var(--success)]'
                  : 'bg-[color:var(--destructive)]',
              )}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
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

function buildEmailHref(application: EmployerApplication) {
  const subject = `Your application for ${application.job.title}`
  const body = `Hi ${application.candidate.firstName},\n\nI’ve been reviewing your application for ${application.job.title} at Zosh Technologies. Would you be open to a short conversation about the role?\n\nBest,\n${REVIEWER.name}`
  return `mailto:${application.candidate.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
