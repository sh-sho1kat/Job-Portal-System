import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Calendar03Icon,
  CancelCircleIcon,
  CheckmarkCircleIcon,
  CreditCardIcon,
  CrownIcon,
  Download04Icon,
  InformationCircleIcon,
  RocketIcon,
  SparklesIcon,
} from '@hugeicons/core-free-icons'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  CREDITS,
  INVOICES,
  PAYMENT_METHODS,
  PLANS,
  SUBSCRIPTION,
  formatBillingDate,
  formatUsd,
  planById,
  planPrice,
} from './data'
import type { BillingCycle, Invoice, Plan, Subscription } from './data'

const INVOICE_STATUS_TONE: Record<Invoice['status'], string> = {
  PAID: 'text-[color:var(--neu-success-text)]',
  DUE: 'text-[color:var(--neu-error-text)]',
  REFUNDED: 'text-[var(--muted-foreground)]',
}

const PLAN_ICONS = { starter: RocketIcon, growth: SparklesIcon, enterprise: CrownIcon } as const

function planIcon(planId: string) {
  return PLAN_ICONS[planId as keyof typeof PLAN_ICONS] ?? RocketIcon
}

function PlanIcon({ planId }: { planId: string }) {
  const Icon = planIcon(planId)
  return <HugeiconsIcon icon={Icon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
}

function FeatureValue({ included }: { included: Plan['features'][number]['included'] }) {
  if (included === true) {
    return (
      <span className="flex items-center gap-1.5 text-[13px] text-[var(--foreground)]">
        <HugeiconsIcon
          icon={CheckmarkCircleIcon}
          strokeWidth={2}
          aria-hidden="true"
          className="size-4 shrink-0 text-[color:var(--neu-success-text)]"
        />
        Included
      </span>
    )
  }
  if (included === false) {
    return (
      <span className="flex items-center gap-1.5 text-[13px] text-[var(--muted-foreground)]">
        <HugeiconsIcon
          icon={CancelCircleIcon}
          strokeWidth={1.8}
          aria-hidden="true"
          className="size-4 shrink-0 opacity-60"
        />
        Not included
      </span>
    )
  }
  return <span className="text-[13px] font-medium text-[var(--foreground)]">{included}</span>
}

/** Employer billing — the current subscription, plan comparison, credits,
 *  payment method, and invoice history. All mutations stay in local state
 *  until a billing provider is wired behind the gateway. */
export function EmployerBillingPage() {
  const [subscription, setSubscription] = React.useState<Subscription>(SUBSCRIPTION)
  const [cycle, setCycle] = React.useState<BillingCycle>(SUBSCRIPTION.cycle)

  const currentPlan = planById(subscription.planId) ?? PLANS[0]
  const currentPrice = planPrice(currentPlan, subscription.cycle)

  const changePlan = (plan: Plan) => {
    setSubscription((current) => ({
      ...current,
      planId: plan.id,
      cycle: plan.custom ? current.cycle : cycle,
    }))
  }

  const cancelPlan = () => {
    const starter = planById('starter') ?? PLANS[0]
    setSubscription({ ...SUBSCRIPTION, planId: starter.id, cycle: 'MONTHLY' })
    setCycle('MONTHLY')
  }

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <header className="max-w-2xl">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.035em] text-[var(--foreground)] md:text-[34px]">
          Billing &amp; plans
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
          Your subscription, featured-posting credits, and invoices — all in one place.
        </p>
      </header>

      <div className="mt-6 flex flex-col gap-5">
        {/* Current plan — what you're on, what it costs, what's left in it. */}
        <Card variant="raised" className="gap-0 py-0">
          <CardContent className="px-5 py-5 md:px-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--neu-surface)] [background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-plate)]"
                >
                  <PlanIcon planId={currentPlan.id} />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-[var(--foreground)]">
                    Current plan
                    <span className="text-[var(--neu-accent-ink)]">{currentPlan.name}</span>
                    <Badge variant="primary" className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                      {subscription.cycle === 'ANNUAL' ? 'Annual' : 'Monthly'}
                    </Badge>
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[var(--muted-foreground)]">
                    {currentPrice === null ? (
                      'Custom pricing — talk to your account manager'
                    ) : currentPrice === 0 ? (
                      'Free — no billing cycle'
                    ) : (
                      <>
                        {formatUsd(currentPrice)}/mo · renews{' '}
                        {formatBillingDate(subscription.renewsOn)}
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href="#plans"
                  className={buttonClassName({
                    variant: 'soft',
                    size: 'sm',
                    className: 'shrink-0',
                  })}
                >
                  Change plan
                </a>
                {currentPlan.id !== 'starter' && (
                  <Button variant="ghost" size="sm" onClick={cancelPlan} className="shrink-0">
                    Cancel plan
                  </Button>
                )}
              </div>
            </div>

            {/* Featured-posting credits — only meaningful on plans that include them. */}
            {currentPlan.id !== 'starter' && (
              <div className="mt-5 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] p-4 shadow-[var(--neu-shadow-inset-sm)]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--foreground)]">
                    <HugeiconsIcon icon={SparklesIcon} strokeWidth={1.8} aria-hidden="true" className="size-4 text-[var(--neu-accent-ink)]" />
                    Featured-posting credits
                  </p>
                  <p className="text-[12px] tabular-nums text-[var(--muted-foreground)]">
                    Resets {formatBillingDate(CREDITS.resetsOn)}
                  </p>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--neu-surface-low)]">
                    <div
                      className="h-full rounded-full bg-[var(--primary)]"
                      style={{ width: `${Math.min(100, (CREDITS.used / CREDITS.included) * 100)}%` }}
                    />
                  </div>
                  <p className="shrink-0 text-[12px] font-semibold tabular-nums text-[var(--foreground)]">
                    {CREDITS.used} / {CREDITS.included} used
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Plans comparison. */}
        <section id="plans" aria-label="Available plans" className="flex flex-col gap-4 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--foreground)]">
                Plans
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--muted-foreground)]">
                Switch anytime — changes apply at the next renewal.
              </p>
            </div>
            {/* Billing cycle toggle — segmented control. */}
            <div
              role="group"
              aria-label="Billing cycle"
              className="flex items-center gap-1 rounded-full bg-[var(--neu-surface)] p-1 shadow-[var(--neu-shadow-inset-sm)]"
            >
              {(['MONTHLY', 'ANNUAL'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setCycle(option)}
                  aria-pressed={cycle === option}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-[12px] font-semibold outline-hidden transition-all duration-[var(--neu-duration)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none',
                    cycle === option
                      ? '[background-image:var(--neu-fill-primary)] text-[var(--primary-foreground)] shadow-[var(--neu-shadow-primary)]'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                  )}
                >
                  {option === 'MONTHLY' ? 'Monthly' : 'Annual'}
                  {option === 'ANNUAL' && (
                    <span className="ms-1.5 text-[10px] font-bold text-[color:var(--neu-success-text)]">
                      −20%
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const price = planPrice(plan, cycle)
              const isCurrent = plan.id === subscription.planId
              return (
                <Card
                  key={plan.id}
                  variant="raised"
                  className={cn(
                    'relative gap-0 py-0',
                    isCurrent && 'shadow-[var(--neu-shadow-plate)] ring-2 ring-[color:var(--neu-selected-border)]',
                  )}
                >
                  <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
                    <CardTitle className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-raised)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-raised-sm)]"
                      >
                        <PlanIcon planId={plan.id} />
                      </span>
                      {plan.name}
                      {isCurrent && (
                        <Badge variant="primary" className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold">
                          Current
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>{plan.pitch}</CardDescription>
                  </CardHeader>

                  <CardContent className="px-5 pb-5 pt-4 md:px-6">
                    <p className="flex items-baseline gap-1.5">
                      <span className="text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--foreground)]">
                        {price === null ? 'Custom' : price === 0 ? 'Free' : formatUsd(price)}
                      </span>
                      {price !== null && price > 0 && (
                        <span className="text-[12px] text-[var(--muted-foreground)]">/mo</span>
                      )}
                    </p>
                    {cycle === 'ANNUAL' && !plan.custom && price !== null && price > 0 && (
                      <p className="mt-1 text-[11px] text-[color:var(--neu-success-text)]">
                        {formatUsd(price * 12)} billed yearly
                      </p>
                    )}

                    <ul className="mt-4 flex flex-col gap-2.5 border-t border-dashed border-[color:var(--border)] pt-4">
                      {plan.features.map((feature) => (
                        <li key={feature.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                          <span className="text-[12.5px] text-[var(--muted-foreground)]">{feature.label}</span>
                          <FeatureValue included={feature.included} />
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5">
                      {isCurrent ? (
                        <Button variant="soft" size="sm" className="w-full" disabled>
                          Current plan
                        </Button>
                      ) : plan.custom ? (
                        <Button variant="primary" size="sm" className="w-full" onClick={() => changePlan(plan)}>
                          Contact sales
                        </Button>
                      ) : (
                        <Button
                          variant={plan.highlight ? 'primary' : 'soft'}
                          size="sm"
                          className="w-full"
                          onClick={() => changePlan(plan)}
                        >
                          {plan.id === 'starter' ? 'Downgrade' : 'Upgrade'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          {/* Payment method. */}
          <Card variant="raised" className="gap-0 py-0">
            <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
              <CardTitle>Payment method</CardTitle>
              <CardDescription>Charged at each renewal.</CardDescription>
            </CardHeader>
            <CardContent className="px-5 pb-5 pt-4 md:px-6">
              {PAYMENT_METHODS.map((method) => (
                <div
                  key={method.last4}
                  className="flex items-center gap-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] px-4 py-3.5 shadow-[var(--neu-shadow-inset-sm)]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-raised)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-raised-sm)]"
                  >
                    <HugeiconsIcon icon={CreditCardIcon} strokeWidth={1.8} className="size-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-[var(--foreground)]">
                      {method.brand} •••• {method.last4}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[var(--muted-foreground)]">
                      Expires {method.expiresOn}
                    </p>
                  </div>
                  {method.isDefault && (
                    <Badge variant="soft" className="shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold">
                      Default
                    </Badge>
                  )}
                </div>
              ))}
              <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-[var(--muted-foreground)]">
                <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={1.8} aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                Card updates are handled at checkout by the payment provider.
              </p>
            </CardContent>
          </Card>

          {/* Billing history. */}
          <Card variant="raised" className="gap-0 overflow-hidden py-0">
            <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
              <CardTitle>Billing history</CardTitle>
              <CardDescription>Invoices from the last billing year.</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-2 pt-2 md:pb-4">
              <ul className="flex flex-col">
                {INVOICES.map((invoice, index) => (
                  <li key={invoice.id}>
                    <div className="flex items-center gap-3 px-5 py-3 md:px-6">
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[var(--muted-foreground)] shadow-[var(--neu-shadow-inset-sm)]"
                      >
                        <HugeiconsIcon icon={Calendar03Icon} strokeWidth={1.8} className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-[var(--foreground)]">
                          {invoice.description}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] tabular-nums text-[var(--muted-foreground)]">
                          {invoice.number} · {formatBillingDate(invoice.issuedOn)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 text-[12px] font-semibold tabular-nums',
                          INVOICE_STATUS_TONE[invoice.status],
                        )}
                      >
                        {formatUsd(invoice.amount)}
                      </span>
                      <a
                        href="#"
                        onClick={(event) => event.preventDefault()}
                        aria-label={`Download invoice ${invoice.number}`}
                        title="Download invoice"
                        className={buttonClassName({
                          variant: 'ghost',
                          size: 'icon',
                          className:
                            'size-8 shrink-0 text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                        })}
                      >
                        <HugeiconsIcon icon={Download04Icon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
                      </a>
                    </div>
                    {index < INVOICES.length - 1 && (
                      <div className="mx-5 border-b border-dashed border-[color:var(--border)] md:mx-6" />
                    )}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
