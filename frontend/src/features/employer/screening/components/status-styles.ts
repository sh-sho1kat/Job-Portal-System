import type { AiShortListStatus } from '../../dashboard/data'

export const STATUS_BAR_CLASS: Record<AiShortListStatus, string> = {
  AUTO_SHORTLISTED: 'bg-[color:var(--success)]',
  REVIEW_RECOMMENDED: 'bg-[var(--primary)]',
  PENDING_REVIEW: 'bg-[var(--muted-foreground)]',
  LOW_MATCH: 'bg-[color:var(--destructive)]',
  NOT_SCREENED: 'bg-transparent',
}
