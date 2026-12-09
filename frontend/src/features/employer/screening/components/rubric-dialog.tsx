import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { RotateLeft01Icon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import type { ScreeningDimension, ScreeningRubric } from '../data'
import {
  SCREENING_DIMENSIONS,
  SCREENING_DIMENSION_HINT,
  SCREENING_DIMENSION_LABEL,
  cloneRubric,
  defaultRubricFor,
} from '../data'

function rangeFill(value: number, min: number, max: number) {
  const percent = max > min ? ((value - min) / (max - min)) * 100 : 0
  return {
    backgroundImage: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${percent}%, var(--neu-surface-low) ${percent}%, var(--neu-surface-low) 100%)`,
  }
}

const SLIDER_CLASS = [
  'mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--neu-surface-low)] shadow-[var(--neu-shadow-inset-sm)] outline-hidden',
  '[&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full',
  '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--neu-surface)] [&::-webkit-slider-thumb]:bg-[var(--neu-accent-ink)]',
  '[&::-webkit-slider-thumb]:shadow-[var(--neu-shadow-raised-sm)] [&::-webkit-slider-thumb]:active:cursor-grabbing',
  '[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2',
  '[&::-moz-range-thumb]:border-[var(--neu-surface)] [&::-moz-range-thumb]:bg-[var(--neu-accent-ink)]',
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--ring)]',
].join(' ')

interface RubricDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleTitle: string
  rubric: ScreeningRubric
  onSave: (next: ScreeningRubric) => void
}

/**
 * Per-role rubric editor. Weights always resolve to 100 so the model's score
 * stays easy to read; changing one weight redistributes the remainder across
 * the other two dimensions.
 */
export function RubricDialog({
  open,
  onOpenChange,
  roleTitle,
  rubric,
  onSave,
}: RubricDialogProps) {
  const [draft, setDraft] = React.useState<ScreeningRubric>(() => cloneRubric(rubric))
  const weightId = React.useId()
  const thresholdId = React.useId()
  const yearsId = React.useId()

  const changed = JSON.stringify(draft) !== JSON.stringify(rubric)
  const total = SCREENING_DIMENSIONS.reduce(
    (sum, dimension) => sum + draft.weights[dimension],
    0,
  )

  function updateWeight(dimension: ScreeningDimension, nextValue: number) {
    const value = Math.max(0, Math.min(100, Math.round(nextValue)))
    setDraft((current) => {
      const others = SCREENING_DIMENSIONS.filter((key) => key !== dimension)
      const currentOtherTotal = others.reduce(
        (sum, key) => sum + current.weights[key],
        0,
      )
      const remaining = 100 - value
      const first =
        currentOtherTotal === 0
          ? Math.round(remaining / 2)
          : Math.round((current.weights[others[0]] / currentOtherTotal) * remaining)
      const second = remaining - first

      return {
        ...current,
        weights: {
          ...current.weights,
          [dimension]: value,
          [others[0]]: first,
          [others[1]]: second,
        },
      }
    })
  }

  function resetToDefault() {
    const next = defaultRubricFor(rubric.jobId)
    if (next) setDraft(next)
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({
      ...draft,
      requiredSkills: [...draft.requiredSkills],
      preferredSkills: [...draft.preferredSkills],
      weights: { ...draft.weights },
      relevanceKeywords: [...draft.relevanceKeywords],
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <form onSubmit={submit} className="flex min-w-0 flex-col gap-5">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]">
                <HugeiconsIcon
                  icon={SlidersHorizontalIcon}
                  strokeWidth={1.7}
                  className="size-4"
                  aria-hidden="true"
                />
              </span>
              <DialogTitle>Screening rubric</DialogTitle>
            </div>
            <DialogDescription>
              Decide how the next run for <strong className="font-semibold text-[var(--foreground)]">{roleTitle}</strong>{' '}
              weighs the evidence. A change marks the role’s current scores as stale until you
              run screening again.
            </DialogDescription>
          </DialogHeader>

          <section aria-labelledby={`${weightId}-heading`}>
            <div className="flex items-end justify-between gap-3">
              <div>
                <h3
                  id={`${weightId}-heading`}
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]"
                >
                  Signal weights
                </h3>
                <p className="mt-1 text-[11.5px] leading-4 text-[var(--muted-foreground)]">
                  These always add up to 100%.
                </p>
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-[var(--foreground)]">
                {total}%
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-4">
              {SCREENING_DIMENSIONS.map((dimension) => {
                const inputId = `${weightId}-${dimension}`
                return (
                  <div key={dimension}>
                    <div className="flex items-baseline justify-between gap-3">
                      <label
                        htmlFor={inputId}
                        className="text-[12.5px] font-semibold text-[var(--foreground)]"
                      >
                        {SCREENING_DIMENSION_LABEL[dimension]}
                      </label>
                      <output
                        htmlFor={inputId}
                        className="text-[12px] font-bold tabular-nums text-[var(--neu-accent-ink)]"
                      >
                        {draft.weights[dimension]}%
                      </output>
                    </div>
                    <p className="mt-0.5 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
                      {SCREENING_DIMENSION_HINT[dimension]}
                    </p>
                    <input
                      id={inputId}
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={draft.weights[dimension]}
                      onChange={(event) => updateWeight(dimension, Number(event.target.value))}
                      className={SLIDER_CLASS}
                      style={rangeFill(draft.weights[dimension], 0, 100)}
                      aria-valuetext={`${draft.weights[dimension]} percent`}
                    />
                  </div>
                )
              })}
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] p-3 shadow-[var(--neu-shadow-inset-sm)]">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={yearsId} className="text-[11.5px] font-semibold text-[var(--foreground)]">
                  Minimum experience
                </label>
                <output htmlFor={yearsId} className="text-[11.5px] font-bold tabular-nums text-[var(--foreground)]">
                  {draft.minYears} yrs
                </output>
              </div>
              <input
                id={yearsId}
                type="range"
                min={0}
                max={10}
                step={1}
                value={draft.minYears}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, minYears: Number(event.target.value) }))
                }
                className={SLIDER_CLASS}
                style={rangeFill(draft.minYears, 0, 10)}
                aria-valuetext={`${draft.minYears} years`}
              />
            </div>

            <div className="rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] p-3 shadow-[var(--neu-shadow-inset-sm)]">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={thresholdId} className="text-[11.5px] font-semibold text-[var(--foreground)]">
                  Auto-shortlist at
                </label>
                <output htmlFor={thresholdId} className="text-[11.5px] font-bold tabular-nums text-[var(--foreground)]">
                  {draft.autoShortlistThreshold}
                </output>
              </div>
              <input
                id={thresholdId}
                type="range"
                min={75}
                max={95}
                step={1}
                value={draft.autoShortlistThreshold}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    autoShortlistThreshold: Number(event.target.value),
                  }))
                }
                className={SLIDER_CLASS}
                style={rangeFill(draft.autoShortlistThreshold, 75, 95)}
                aria-valuetext={`${draft.autoShortlistThreshold} out of 100`}
              />
            </div>
          </div>

          <section aria-labelledby={`${weightId}-skills-heading`}>
            <div className="flex items-center gap-2">
              <h3
                id={`${weightId}-skills-heading`}
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]"
              >
                Must-have skills
              </h3>
              <span className="text-[10px] text-[var(--muted-foreground)]">from the role brief</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {draft.requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className={cn(
                    'rounded-[var(--neu-radius-small)] border border-[color:var(--border)] bg-[var(--neu-surface)] px-2 py-1 text-[10.5px] font-semibold text-[var(--foreground)] shadow-[var(--neu-shadow-raised-sm)]',
                  )}
                >
                  {skill}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[10.5px] leading-4 text-[var(--muted-foreground)]">
              Edit the job posting to change the must-have list. The rubric only controls how they
              are weighed.
            </p>
          </section>

          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={resetToDefault}>
              <HugeiconsIcon icon={RotateLeft01Icon} strokeWidth={1.8} aria-hidden="true" />
              Reset to role default
            </Button>
            <Button type="button" variant="soft" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!changed}>
              Save rubric
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
