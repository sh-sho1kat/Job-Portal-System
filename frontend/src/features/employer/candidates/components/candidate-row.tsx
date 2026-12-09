import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  Briefcase01Icon,
  Location01Icon,
  Note01Icon,
  StarIcon,
} from '@hugeicons/core-free-icons'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { TalentCandidate } from '../data'
import {
  AVAILABILITY_LABEL,
  AVAILABILITY_TONE,
  candidateLocation,
  formatShortDate,
  fullName,
  initials,
} from '../data'

interface CandidateRowProps {
  candidate: TalentCandidate
  active: boolean
  onSelect: (candidate: TalentCandidate) => void
}

/** One profile in the talent rail — scannable without opening the detail pane. */
export function CandidateRow({ candidate, active, onSelect }: CandidateRowProps) {
  const name = fullName(candidate)
  const location = candidateLocation(candidate)
  const availability = AVAILABILITY_LABEL[candidate.availability]
  const shortlistCount = candidate.shortlistedFor.length
  const noteCount = candidate.notes.length

  return (
    <button
      type="button"
      onClick={() => onSelect(candidate)}
      aria-pressed={active}
      aria-label={`${name}, ${candidate.currentTitle} at ${candidate.currentCompany}, ${location}, ${availability}, last active ${formatShortDate(
        candidate.lastActiveAt,
      )}${
        shortlistCount > 0
          ? `, shortlisted for ${shortlistCount} ${shortlistCount === 1 ? 'role' : 'roles'}`
          : ''
      }${noteCount > 0 ? `, ${noteCount} private ${noteCount === 1 ? 'note' : 'notes'}` : ''}`}
      className={cn(
        'group relative flex w-full min-w-0 items-start gap-3 border-b border-[color:var(--border)] px-4 py-3.5 text-left outline-hidden transition-[background-color,box-shadow] duration-[var(--neu-duration)] last:border-b-0 hover:bg-[var(--neu-surface-soft)] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none md:px-5',
        active && 'bg-[var(--neu-selected)] hover:bg-[var(--neu-selected)]',
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[3px] bg-[var(--primary)]"
        />
      ) : null}

      <Avatar size="sm" className="mt-0.5">
        <AvatarFallback>{initials(candidate)}</AvatarFallback>
      </Avatar>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[13.5px] font-semibold leading-5 text-[var(--foreground)]">
            {name}
          </span>
          <span className="ms-auto shrink-0 text-[10.5px] font-medium tabular-nums text-[var(--muted-foreground)]">
            {formatShortDate(candidate.lastActiveAt)}
          </span>
        </span>

        <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11.5px] leading-4 text-[var(--muted-foreground)]">
          <HugeiconsIcon
            icon={Briefcase01Icon}
            strokeWidth={1.6}
            className="size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">
            {candidate.currentTitle} · {candidate.currentCompany}
          </span>
        </span>

        <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[11px] leading-4 text-[var(--muted-foreground)]">
          <HugeiconsIcon
            icon={Location01Icon}
            strokeWidth={1.6}
            className="size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">
            {location} · {candidate.yearsExperience} yrs
          </span>
        </span>

        <span className="mt-2 flex min-w-0 flex-wrap items-center gap-1.5">
          <Badge variant={AVAILABILITY_TONE[candidate.availability]}>{availability}</Badge>
          {shortlistCount > 0 ? (
            <Badge variant="primary">
              <HugeiconsIcon icon={StarIcon} strokeWidth={1.9} aria-hidden="true" />
              {shortlistCount} {shortlistCount === 1 ? 'shortlist' : 'shortlists'}
            </Badge>
          ) : null}
          {noteCount > 0 ? (
            <span
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--muted-foreground)]"
              aria-label={`${noteCount} private ${noteCount === 1 ? 'note' : 'notes'}`}
            >
              <HugeiconsIcon icon={Note01Icon} strokeWidth={1.7} className="size-3" aria-hidden="true" />
              {noteCount}
            </span>
          ) : null}
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={1.8}
            className={cn(
              'ms-auto size-3.5 shrink-0 text-[var(--muted-foreground)] transition-transform duration-[var(--neu-duration)] motion-reduce:transition-none',
              active
                ? 'translate-x-0 text-[var(--primary)]'
                : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
            )}
            aria-hidden="true"
          />
        </span>
      </span>
    </button>
  )
}
