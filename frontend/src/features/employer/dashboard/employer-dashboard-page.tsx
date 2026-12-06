import { HugeiconsIcon } from '@hugeicons/react'
import {
  Calendar03Icon,
  CheckmarkBadge04Icon,
  PlusSignIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { buttonClassName } from '@/components/ui/button'
import { EMPLOYER, METRICS } from './data'
import { ApplicationsChart } from './components/applications-chart'
import { AttentionCard } from './components/attention-card'
import { AiInsightsCard } from './components/ai-insights-card'
import { CompanyCard } from './components/company-card'
import { LivePostingsCard } from './components/live-postings-card'
import { MetricRibbon } from './components/metric-ribbon'
import { PipelineCard } from './components/pipeline-card'
import { RecentApplicationsCard } from './components/recent-applications-card'

/**
 * Employer overview — the hiring desk in one screen: the measures that moved,
 * the applications that need a decision, and the pipeline they belong to.
 */
export function EmployerDashboardPage() {
  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-xs font-bold tracking-wide text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset)]"
            >
              {EMPLOYER.company.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                {EMPLOYER.company.shortName}
              </p>
              <p className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                Verified employer
                {EMPLOYER.company.companyStatus === 'ACTIVE' && (
                  <HugeiconsIcon
                    icon={CheckmarkBadge04Icon}
                    strokeWidth={1.8}
                    role="img"
                    aria-label="Verified company"
                    className="size-3.5 text-[var(--neu-accent-ink)]"
                  />
                )}
              </p>
            </div>
            <Badge variant="success" className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              Active
            </Badge>
          </div>

          <h1 className="mt-5 text-[28px] font-bold leading-tight tracking-[-0.035em] text-[var(--foreground)] md:text-[34px]">
            Hiring overview
          </h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--muted-foreground)]">
            A read on your hiring across {METRICS[0].value} live roles, and the decisions waiting
            for your team.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span
            className="inline-flex h-10 items-center gap-2 rounded-[var(--neu-radius-control)] border border-[color:var(--neu-edge)] bg-[var(--neu-surface)] px-3 text-xs font-medium text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset-sm)]"
            aria-label="Dashboard period: last 30 days"
          >
            <HugeiconsIcon icon={Calendar03Icon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
            Last 30 days
          </span>
          <Link
            to="/employer/jobs/new"
            className={buttonClassName({
              variant: 'primary',
              className:
                '[background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)] hover:shadow-[var(--neu-shadow-primary-hover)]',
            })}
          >
            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden="true" className="size-4" />
            Post a job
          </Link>
        </div>
      </div>

      {/* One rhythm for every section below the header. */}
      <div className="mt-6 flex flex-col gap-5">
        <MetricRibbon metrics={METRICS} />

        {/* Two independent columns: the chart grows into its own column when
            the exact-data table opens — the right column never moves. */}
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(19rem,0.82fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <ApplicationsChart />
            <AiInsightsCard />
          </div>

          <aside aria-label="Pipeline and actions" className="flex min-w-0 flex-col gap-5">
            <PipelineCard />
            <AttentionCard />
          </aside>
        </div>

        {/* Full width: the candidate table needs the whole row to breathe. */}
        <RecentApplicationsCard />

        <LivePostingsCard />

        <CompanyCard />

        <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          Figures are placeholders while the employer data layer is wired. Company, posting,
          application, and screening shapes already follow company-service, job-service, and
          application-service.
        </p>
      </div>
    </div>
  )
}
