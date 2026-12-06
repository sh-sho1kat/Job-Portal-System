import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Calendar03Icon,
  TaskDone01Icon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ATTENTION_ITEMS } from '../data'

const ATTENTION_ICONS = {
  review: UserMultipleIcon,
  shortlist: TaskDone01Icon,
  interview: Calendar03Icon,
} as const

/** Three honest next actions — the dashboard's "what now" rather than a feed. */
export function AttentionCard() {
  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>Needs attention</CardTitle>
        <CardDescription>Work already waiting on you this week.</CardDescription>
        <div className="col-start-2 row-span-2 row-start-1 justify-self-end">
          <Badge variant="soft" className="rounded-full px-2.5 py-0.5 text-[11px]">
            {ATTENTION_ITEMS.length} open
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col px-0 pt-4">
        <ul className="flex flex-1 flex-col justify-evenly">
          {ATTENTION_ITEMS.map((item, index) => (
            <li key={item.id}>
              <Link
                to={item.href}
                className="group flex items-start gap-3 px-5 py-3.5 outline-hidden transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] focus-visible:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:px-6"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]"
                >
                  <HugeiconsIcon
                    icon={ATTENTION_ICONS[item.icon]}
                    strokeWidth={1.8}
                    className="size-4"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold leading-snug text-[var(--foreground)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] text-[var(--muted-foreground)]">
                    {item.detail}
                  </p>
                </div>
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="mt-1 size-3.5 shrink-0 text-[var(--muted-foreground)] opacity-45 transition-opacity duration-[var(--neu-duration)] group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                />
              </Link>
              {index < ATTENTION_ITEMS.length - 1 && <Separator className="mx-5 w-auto md:mx-6" />}
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="mt-2 h-12 border-t border-[color:var(--border)] px-3">
        <Link
          to="/employer/applications"
          className={buttonClassName({
            variant: 'ghost',
            size: 'sm',
            className: 'w-full justify-between text-[var(--neu-accent-ink)]',
          })}
        >
          Review all applications
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
        </Link>
      </CardFooter>
    </Card>
  )
}
