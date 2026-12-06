import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  Idea01Icon,
  SparklesIcon,
  StarIcon,
  UserCheckIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { AI_INSIGHTS } from '../data'

const INSIGHT_ICONS = {
  shortlist: UserCheckIcon,
  review: StarIcon,
  suggestion: Idea01Icon,
} as const

const INSIGHT_INK = {
  shortlist: 'text-[color:var(--neu-success-text)]',
  review: 'text-[var(--neu-accent-ink)]',
  suggestion: 'text-[color:var(--neu-error-text)]',
} as const

/**
 * What the AI screening run found today — auto-shortlists, candidates that
 * need a human eye, and one concrete suggestion for a weak posting. Links on
 * to the full AI screening desk.
 */
export function AiInsightsCard() {
  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle className="flex items-center gap-1.5">
          <HugeiconsIcon
            icon={SparklesIcon}
            strokeWidth={1.8}
            aria-hidden="true"
            className="size-4 text-[var(--neu-accent-ink)]"
          />
          AI Screening Insights
        </CardTitle>
        <CardDescription>Findings from today's automated screening run.</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col px-0 pt-4">
        <ul className="flex flex-1 flex-col justify-evenly">
          {AI_INSIGHTS.map((insight, index) => (
            <li key={insight.id}>
              <Link
                to={insight.href}
                className="group flex items-start gap-3 px-5 py-3.5 outline-hidden transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] focus-visible:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:px-6"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] shadow-[var(--neu-shadow-inset-sm)]"
                >
                  <HugeiconsIcon
                    icon={INSIGHT_ICONS[insight.tone]}
                    strokeWidth={1.8}
                    className={`size-4 ${INSIGHT_INK[insight.tone]}`}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold leading-snug text-[var(--foreground)]">
                    {insight.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--muted-foreground)]">
                    {insight.detail}
                  </p>
                </div>
              </Link>
              {index < AI_INSIGHTS.length - 1 && <Separator className="mx-5 w-auto md:mx-6" />}
            </li>
          ))}
        </ul>
      </CardContent>

      <div className="mt-auto flex h-12 items-center border-t border-[color:var(--border)] px-5 md:px-6">
        <Link
          to="/employer/ai-screening"
          className="group inline-flex items-center gap-1.5 rounded-[var(--neu-radius-small)] text-[12.5px] font-semibold text-[var(--neu-accent-ink)] outline-hidden transition-colors duration-[var(--neu-duration)] hover:text-[color:var(--accent-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none"
        >
          View AI Dashboard
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-3.5 transition-transform duration-[var(--neu-duration)] group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      </div>
    </Card>
  )
}
