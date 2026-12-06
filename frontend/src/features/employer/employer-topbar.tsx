import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUpRight01Icon, Notification03Icon } from '@hugeicons/core-free-icons'
import { Link, useLocation } from 'react-router-dom'

import { ThemeToggle } from '@/components/theme-toggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { buttonClassName } from '@/components/ui/button'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { EMPLOYER } from './dashboard/data'

const PAGE_TITLES: Record<string, string> = {
  '/employer': 'Overview',
  '/employer/jobs': 'Job postings',
  '/employer/applications': 'Applications',
  '/employer/company': 'Company profile',
  '/employer/settings': 'Settings',
}

function currentPageTitle(pathname: string) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  const match = Object.keys(PAGE_TITLES)
    .filter((path) => path !== '/employer' && pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0]
  return match ? PAGE_TITLES[match] : 'Employer'
}

/**
 * Employer app bar: navigation trigger, a quiet breadcrumb, and the three
 * controls an employer actually reaches for — the public board, theme, and
 * the review inbox.
 */
export function EmployerTopbar() {
  const { pathname } = useLocation()
  const pageTitle = currentPageTitle(pathname)

  return (
    <header className="sticky top-0 z-30 border-b border-[color:var(--border)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-raised)]">
      <div className="flex h-16 items-center gap-2 px-3 sm:px-4 md:px-6">
        <SidebarTrigger
          label="Toggle employer navigation"
          className="shrink-0 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        />

        <span aria-hidden="true" className="hidden h-5 w-px shrink-0 bg-[color:var(--border)] sm:block" />

        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-[11px] sm:flex">
            <Link
              to="/employer"
              className="rounded-[var(--neu-radius-small)] text-[var(--muted-foreground)] outline-hidden transition-colors duration-[var(--neu-duration)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]"
            >
              Employer
            </Link>
            <span aria-hidden="true" className="text-[var(--muted-foreground)]/55">
              /
            </span>
            <span className="truncate font-medium text-[var(--foreground)]">{pageTitle}</span>
          </nav>
          <p className="truncate text-sm font-semibold text-[var(--foreground)] sm:hidden">{pageTitle}</p>
        </div>

        <div className="ms-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <Link
            to="/jobs"
            className={buttonClassName({
              variant: 'ghost',
              size: 'sm',
              className: 'hidden text-[var(--muted-foreground)] lg:inline-flex',
            })}
          >
            View job board
            <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
          </Link>

          <span
            aria-hidden="true"
            className="mx-0.5 hidden h-5 w-px bg-[color:var(--border)] lg:block"
          />

          <ThemeToggle className="shrink-0 [zoom:0.25]" />

          <Link
            to="/employer/applications"
            aria-label="6 applications waiting for review"
            title="6 applications waiting for review"
            className={buttonClassName({
              variant: 'ghost',
              size: 'icon',
              className:
                'relative size-9 text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
            })}
          >
            <HugeiconsIcon icon={Notification03Icon} strokeWidth={1.8} aria-hidden="true" className="size-4.5" />
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-[var(--primary)] text-[9px] font-bold leading-none text-[var(--primary-foreground)] ring-2 ring-[var(--neu-surface)]"
            >
              6
            </span>
          </Link>

          <Link
            to="/employer/settings"
            aria-label="Open account settings"
            className="flex items-center gap-2 rounded-full py-1 pe-1 ps-1 outline-hidden transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] sm:pe-2.5 motion-reduce:transition-none"
          >
            <Avatar size="sm">
              <AvatarFallback className="text-[11px] font-bold text-[var(--neu-accent-ink)]">
                {EMPLOYER.user.initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden min-w-0 text-left lg:block">
              <span className="block truncate text-xs font-semibold leading-tight text-[var(--foreground)]">
                {EMPLOYER.user.firstName} {EMPLOYER.user.lastName}
              </span>
              <span className="mt-0.5 block truncate text-[10px] leading-tight text-[var(--muted-foreground)]">
                {EMPLOYER.user.role}
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
