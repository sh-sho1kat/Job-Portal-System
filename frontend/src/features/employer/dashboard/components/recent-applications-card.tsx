import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, StarIcon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  APPLICATION_STATUS_LABEL,
  APPLICATION_STATUS_TONE,
  RECENT_APPLICATIONS,
} from '../data'

function MatchMeter({ score }: { score: number | null }) {
  if (score === null) {
    return <span className="text-[11px] text-[var(--muted-foreground)]">Not screened</span>
  }

  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`AI match ${score} out of 100`}>
      <span
        aria-hidden="true"
        className="h-1.5 w-8 overflow-hidden rounded-full bg-[var(--neu-surface)] shadow-[var(--neu-shadow-inset-sm)]"
      >
        <span
          className="block h-full rounded-full bg-[var(--primary)]"
          style={{ width: `${score}%` }}
        />
      </span>
      <span className="text-[11px] font-semibold tabular-nums text-[var(--foreground)]">{score}</span>
    </span>
  )
}

/** The latest five candidates in the company inbox. */
export function RecentApplicationsCard() {
  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>Recent applications</CardTitle>
        <CardDescription>The latest people to reach your inbox.</CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 justify-self-end">
          <Link
            to="/employer/applications"
            className={buttonClassName({
              variant: 'ghost',
              size: 'sm',
              className: 'text-[var(--neu-accent-ink)]',
            })}
          >
            View all
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </CardHeader>

      <CardContent className="px-0 pt-4">
        <ul className="flex flex-col">
          {RECENT_APPLICATIONS.map((application, index) => (
            <li key={application.id}>
              <Link
                to="/employer/applications"
                aria-label={`Review ${application.name}'s application for ${application.role}`}
                className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5 outline-hidden transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] focus-visible:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:grid-cols-[auto_minmax(0,1.25fr)_5.5rem_6.5rem_auto] md:px-6 lg:grid-cols-[auto_minmax(0,1.25fr)_5.5rem_6.5rem_auto_1.25rem]"
              >
                <Avatar size="sm">
                  <AvatarFallback className="text-[11px] font-bold text-[var(--neu-accent-ink)]">
                    {application.initials}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0">
                  <p className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]">
                    <span className="truncate">{application.name}</span>
                    {application.starred && (
                      <HugeiconsIcon
                        icon={StarIcon}
                        strokeWidth={2}
                        role="img"
                        aria-label="Starred candidate"
                        className="size-3.5 shrink-0 text-[var(--primary)]"
                      />
                    )}
                  </p>
                  <p className="truncate text-xs text-[var(--muted-foreground)]">{application.role}</p>
                </div>

                <p className="hidden text-xs tabular-nums text-[var(--muted-foreground)] md:block">
                  {application.appliedLabel}
                </p>

                <div className="hidden md:flex">
                  <MatchMeter score={application.match} />
                </div>

                <Badge
                  variant={APPLICATION_STATUS_TONE[application.status]}
                  className="justify-self-end rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                >
                  {APPLICATION_STATUS_LABEL[application.status]}
                </Badge>

                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                  aria-hidden="true"
                  className={cn(
                    'hidden size-3.5 text-[var(--muted-foreground)] opacity-0 transition-opacity duration-[var(--neu-duration)] group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none lg:block',
                  )}
                />
              </Link>
              {index < RECENT_APPLICATIONS.length - 1 && <Separator className="mx-5 w-auto md:mx-6" />}
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="mt-2 justify-between border-t border-[color:var(--border)] px-5 py-3 text-xs text-[var(--muted-foreground)] md:px-6">
        <span>
          Waiting for review: <span className="font-semibold text-[var(--foreground)]">6</span>
        </span>
        <span>Auto-sorted by newest</span>
      </CardFooter>
    </Card>
  )
}
