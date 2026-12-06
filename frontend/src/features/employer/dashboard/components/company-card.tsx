import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, CheckmarkBadge04Icon, MapPinIcon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { EMPLOYER } from '../data'

/**
 * A compact window into the public company profile. It closes the right rail
 * with the part of the employer record candidates check before applying.
 */
export function CompanyCard() {
  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>Company page</CardTitle>
        <CardDescription>What candidates see before they apply.</CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 justify-self-end">
          <Badge variant="success" className="rounded-full px-2.5 py-0.5 text-[11px]">
            Verified
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="px-5 pt-4 md:px-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[11px] font-bold tracking-wide text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]"
          >
            {EMPLOYER.company.initials}
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--foreground)]">
              <span className="truncate">{EMPLOYER.company.shortName}</span>
              <HugeiconsIcon
                icon={CheckmarkBadge04Icon}
                strokeWidth={1.8}
                role="img"
                aria-label="Verified company"
                className="size-3.5 shrink-0 text-[var(--neu-accent-ink)]"
              />
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
              <HugeiconsIcon icon={MapPinIcon} strokeWidth={1.8} aria-hidden="true" className="size-3" />
              {EMPLOYER.company.headquarters}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface-low)] px-3 py-2.5 shadow-[var(--neu-shadow-inset-sm)]">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-medium text-[var(--foreground)]">Profile completeness</span>
            <span className="font-semibold tabular-nums text-[var(--neu-accent-ink)]">100%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--neu-surface)]">
            <span className="block h-full w-full rounded-full bg-[var(--primary)]" />
          </div>
        </div>
      </CardContent>

      <CardFooter className="mt-4 h-12 border-t border-[color:var(--border)] px-3">
        <Link
          to="/employer/company"
          className={buttonClassName({
            variant: 'ghost',
            size: 'sm',
            className: 'w-full justify-between text-[var(--neu-accent-ink)]',
          })}
        >
          Preview company page
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  )
}
