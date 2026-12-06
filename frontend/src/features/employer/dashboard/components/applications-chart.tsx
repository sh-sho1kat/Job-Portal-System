import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { APPLICATION_TREND } from '../data'

const CHART_WIDTH = 100
const CHART_HEIGHT = 100
const TOP_PADDING = 6

/**
 * Eight weeks of applications as a single soft line. The chart is drawn with
 * percentages so it stays sharp at any width; labels and dots live in HTML so
 * they never stretch with the SVG. The exact numbers live in a disclosure
 * below the plot — same pattern as the neumorphism-ui chart: the chart stays
 * up and the table reveals underneath it.
 */
export function ApplicationsChart() {
  const gradientId = React.useId().replace(/:/g, '')
  const max = Math.max(...APPLICATION_TREND.map((point) => point.value))
  const peak = APPLICATION_TREND.find((point) => point.value === max)

  const points = APPLICATION_TREND.map((point, index) => ({
    ...point,
    x: (index / (APPLICATION_TREND.length - 1)) * CHART_WIDTH,
    y:
      CHART_HEIGHT -
      (point.value / max) * (CHART_HEIGHT - TOP_PADDING * 2) -
      TOP_PADDING,
  }))

  const line = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(' ')
  const area = `${line} L${CHART_WIDTH},${CHART_HEIGHT} L0,${CHART_HEIGHT} Z`

  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>Applications received</CardTitle>
        <CardDescription>Completed applications across every live role.</CardDescription>
        <span className="col-start-2 row-start-1 justify-self-end self-start text-[11px] font-medium text-[var(--muted-foreground)]">
          Last 8 weeks
        </span>
      </CardHeader>

      <CardContent className="px-5 pb-[1.0625rem] pt-5 md:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--foreground)]">
              86
            </p>
            <p className="mt-1.5 text-[11.5px] text-[var(--muted-foreground)]">
              Peak week:{' '}
              <span className="font-semibold text-[var(--foreground)]">{peak?.value}</span> applications
            </p>
          </div>
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[color:var(--neu-success-text)]">
            <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
            18%
            <span className="font-medium text-[var(--muted-foreground)]">vs. previous period</span>
          </p>
        </div>

        <div className="relative mt-5 h-40 sm:h-48">
          {/* Horizontal guides sit behind the plot; the baseline doubles as the
              chart's axis. */}
          <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3].map((line) => (
              <span
                key={line}
                className={cn(
                  'h-px w-full',
                  line === 3 ? 'bg-[color:var(--border)]' : 'border-t border-dashed border-[color:var(--border)]',
                )}
              />
            ))}
          </div>

          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" y2="1" x2="0">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.26" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gradientId})`} />
            <path
              d={line}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {points.map((point, index) => {
            const isLast = index === points.length - 1
            return (
              <span
                key={point.label}
                className="absolute z-10 flex size-0 items-center justify-center"
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
              >
                {isLast && (
                  <span className="absolute bottom-3 right-2 whitespace-nowrap rounded-full border border-[color:var(--border)] bg-[var(--popover)] px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums text-[var(--foreground)] shadow-[var(--neu-shadow-raised-sm)]">
                    {point.value}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    'rounded-full bg-[var(--primary)]',
                    isLast
                      ? 'size-2 shadow-[0_0_0_4px_color-mix(in_srgb,var(--primary)_16%,transparent)]'
                      : 'size-1.5',
                  )}
                />
                {isLast && <span className="sr-only">Latest week: {point.value} applications</span>}
              </span>
            )
          })}
        </div>

        <div className="mt-3 grid grid-cols-8 gap-1" aria-hidden="true">
          {points.map((point, index) => (
            <span
              key={point.label}
              className={cn(
                'text-center text-[10px] leading-tight text-[var(--muted-foreground)]',
                index === points.length - 1 && 'font-semibold text-[var(--foreground)]',
              )}
            >
              {point.label}
            </span>
          ))}
        </div>
        <p className="sr-only">
          {APPLICATION_TREND.map((point) => `${point.label}: ${point.value} applications`).join('. ')}
        </p>
      </CardContent>

      {/* Exact-data disclosure — expands in normal flow: the chart card grows
          and only this column's content below it moves. */}
      <details className="group min-w-0 border-t border-[color:var(--border)] px-3 pb-2 pt-[7px]">
        <summary className="flex h-8 w-full cursor-pointer list-none items-center justify-between gap-3 rounded-[var(--neu-radius-control)] px-3 text-xs font-semibold text-[var(--neu-accent-ink)] outline-hidden transition-colors duration-[var(--neu-duration)] hover:bg-[var(--neu-surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
          View exact data
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-3.5 transition-transform duration-[var(--neu-duration)] group-open:rotate-90 motion-reduce:transition-none"
          />
        </summary>
        <div
          role="region"
          aria-label="Weekly application counts"
          tabIndex={0}
          className="mt-3 max-h-80 overflow-y-auto rounded-[var(--neu-radius-control)] outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] [&_table]:w-full [&_table]:border-collapse [&_table]:text-left [&_table]:text-xs [&_td]:border-b [&_td]:border-[color:var(--border)] [&_td]:px-3 [&_td]:py-2.5 [&_td]:tabular-nums [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-[color:var(--border)] [&_th]:px-3 [&_th]:py-2.5 [&_th]:font-semibold"
        >
          <table>
            <caption className="sr-only">Applications received per week</caption>
            <thead>
              <tr>
                <th scope="col">Week</th>
                <th scope="col" className="text-right">
                  Applications
                </th>
              </tr>
            </thead>
            <tbody>
              {APPLICATION_TREND.map((point) => {
                const isPeak = point.value === max
                return (
                  <tr key={point.label}>
                    <th scope="row">
                      {point.label}
                      {isPeak && (
                        <span className="ms-1.5 text-[10px] font-semibold text-[var(--neu-accent-ink)]">peak</span>
                      )}
                    </th>
                    <td className="text-right">{point.value}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  )
}
