import { HugeiconsIcon } from '@hugeicons/react'
import {
  AiBrain01Icon,
  ArrowLeft01Icon,
  Briefcase01Icon,
  Building02Icon,
  CreditCardIcon,
  Message01Icon,
  Settings02Icon,
  TaskAddIcon,
  UserCheckIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { buttonClassName } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

type SectionPageProps = {
  title: string
  description: string
  icon: typeof Briefcase01Icon
  planned: string[]
}

/**
 * Honest scaffold for the employer routes behind the overview. Each one names
 * the work it will hold, so the navigation is complete without pretending the
 * management screens already exist.
 */
function EmployerSectionScaffold({ title, description, icon, planned }: SectionPageProps) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <header className="max-w-2xl">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.035em] text-[var(--foreground)] md:text-[34px]">
          {title}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted-foreground)]">{description}</p>
      </header>

      <Card variant="raised" className="mt-6 gap-0 overflow-hidden py-0">
        <div className="grid gap-6 px-6 py-10 md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:px-8 md:py-12">
          <span
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-[var(--neu-radius-surface)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset)]"
          >
            <HugeiconsIcon icon={icon} strokeWidth={1.6} className="size-6" />
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--neu-accent-ink)]">
              Next in the employer workspace
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              The {title.toLowerCase()} desk is on the way.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted-foreground)]">
              This section is scaffolded and waiting for its management screen. The overview is
              already a working read on your roles, pipeline, and applications in the meantime.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                to="/employer"
                className={buttonClassName({
                  variant: 'primary',
                  className:
                    '[background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)]',
                })}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} aria-hidden="true" className="size-4" />
                Back to overview
              </Link>
              <Link to="/jobs" className={buttonClassName({ variant: 'ghost' })}>
                View public job board
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-[color:var(--border)] bg-[var(--neu-surface-soft)] px-6 py-5 md:px-8">
          <p className="text-xs font-semibold text-[var(--muted-foreground)]">
            Planned for this section
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {planned.map((item) => (
              <li
                key={item}
                className="rounded-full border border-[color:var(--border)] bg-[var(--neu-surface)] px-3 py-1 text-[11.5px] font-medium text-[var(--foreground)] shadow-[var(--neu-shadow-raised-sm)]"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  )
}

export function EmployerJobsPage() {
  return (
    <EmployerSectionScaffold
      title="Job postings"
      description="Open a role, refine a draft, or close a search — every posting will be managed here."
      icon={Briefcase01Icon}
      planned={['Create and edit drafts', 'Publish and close postings', 'Track views and applicants']}
    />
  )
}

export function EmployerApplicationsPage() {
  return (
    <EmployerSectionScaffold
      title="Applications"
      description="Review candidates, move them through the pipeline, and keep every decision in one place."
      icon={UserMultipleIcon}
      planned={['Filter the candidate inbox', 'Move through pipeline stages', 'Keep private notes and scores']}
    />
  )
}

export function EmployerAiScreeningPage() {
  return (
    <EmployerSectionScaffold
      title="AI screening"
      description="Automated first-pass screening — match scores, shortlist suggestions, and review flags will live here."
      icon={AiBrain01Icon}
      planned={['Per-role screening criteria', 'Match score explanations', 'Review flagged applications']}
    />
  )
}

export function EmployerMessagesPage() {
  return (
    <EmployerSectionScaffold
      title="Messages"
      description="Conversations with candidates and your hiring team — offers, interview notes, and replies."
      icon={Message01Icon}
      planned={['Candidate threads', 'Interview coordination', 'Team mentions and templates']}
    />
  )
}

export function EmployerCompanyPage() {
  return (
    <EmployerSectionScaffold
      title="Company profile"
      description="Your public company page, verification, locations, and brand will live here."
      icon={Building02Icon}
      planned={['Edit the public profile', 'Manage locations and verification', 'Preview the careers page']}
    />
  )
}

export function EmployerCreateJobPage() {
  return (
    <EmployerSectionScaffold
      title="Create job"
      description="Draft a new role — description, requirements, and compensation will be composed here."
      icon={TaskAddIcon}
      planned={['Guided posting form', 'Save drafts and publish', 'Screening question setup']}
    />
  )
}

export function EmployerCandidatesPage() {
  return (
    <EmployerSectionScaffold
      title="Candidates"
      description="A talent pool across every role — search profiles, shortlist, and reach out."
      icon={UserCheckIcon}
      planned={['Search and filter profiles', 'Shortlists per role', 'Direct outreach and notes']}
    />
  )
}

export function EmployerBillingPage() {
  return (
    <EmployerSectionScaffold
      title="Billing & plans"
      description="Your subscription, featured-posting credits, and invoices will be managed here."
      icon={CreditCardIcon}
      planned={['Plan comparison and upgrade', 'Featured-posting credits', 'Invoices and payment methods']}
    />
  )
}

export function EmployerSettingsPage() {
  return (
    <EmployerSectionScaffold
      title="Settings"
      description="Account details, hiring notifications, and team access will be managed here."
      icon={Settings02Icon}
      planned={['Profile and contact details', 'Hiring notifications', 'Team access and roles']}
    />
  )
}
