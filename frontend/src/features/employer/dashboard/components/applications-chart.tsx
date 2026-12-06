import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowUp01Icon } from '@hugeicons/core-free-icons'

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { APPLICATION_TREND } from '../data'

const CHART_WIDTH = 100
const CHART_HEIGHT = 100
const TOP_PADDING = 6

/**
 * Eight weeks of applications as a single soft line. The chart is drawn with
 * percentages so it stays sharp at any width; labels and dots live in HTML so
 * they never stretch with the SVG.
 */
export function ApplicationsChart() {
  const gradientId = React.useId().replace(/:/g, '')
  const max = Math.max(...APPLICATION_TREND.map((point) => point.value))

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
      </CardHeader>

      <CardContent className="flex flex-1 flex-col px-5 pb-2 pt-5 md:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--foreground)]">
            86
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[color:var(--neu-success-text)]">
            <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
            18%
            <span className="font-medium text-[var(--muted-foreground)]">vs. previous period</span>
          </p>
        </div>

        <div className="relative mt-5 min-h-40 flex-1 sm:min-h-48">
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
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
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

      <CardFooter className="mt-4 h-12 justify-between border-t border-[color:var(--border)] px-5 text-xs text-[var(--muted-foreground)] md:px-6">
        <span>
          Peak week: <span className="font-semibold text-[var(--foreground)]">16</span> applications
        </span>
        <span>Last 8 weeks</span>
      </CardFooter>
    </Card>
  )
}
