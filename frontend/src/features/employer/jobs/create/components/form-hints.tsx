import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

export function RequiredMark() {
  return (
    <span aria-hidden="true" className="ms-0.5 font-bold text-[var(--neu-error-text)]">
      *
    </span>
  )
}

export function CharacterCount({
  value,
  max,
  className,
}: {
  value: string
  max: number
  className?: string
}) {
  return (
    <span className={cn('text-[10.5px] tabular-nums text-[var(--muted-foreground)]', className)}>
      {value.length.toLocaleString('en-US')} / {max.toLocaleString('en-US')}
    </span>
  )
}

export function FormErrorText({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-[12.5px] font-medium leading-5 text-[var(--neu-error-text)]">
      {children}
    </p>
  )
}
