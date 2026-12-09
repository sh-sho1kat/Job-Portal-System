/**
 * Employer billing & plans — subscription tiers, the current subscription,
 * featured-posting credits, payment method, and invoice history.
 *
 * No billing service exists behind the gateway yet, so the page runs on this
 * local state: changing plans, toggling the billing cycle, and cancelling all
 * update these records in memory until a real billing provider is wired.
 */

export type BillingCycle = 'MONTHLY' | 'ANNUAL'

export interface PlanFeature {
  label: string
  /** `false` renders the feature as not included; a string renders as its value. */
  included: boolean | string
}

export interface Plan {
  id: string
  name: string
  /** Positioning line shown under the plan name. */
  pitch: string
  /** Monthly price in USD; annual is billed yearly at a discount. */
  monthlyPrice: number | null
  /** Annual per-month equivalent; null = custom pricing. */
  annualMonthlyPrice: number | null
  /** Custom-priced plans show "Custom" instead of a price. */
  custom?: boolean
  highlight?: boolean
  features: PlanFeature[]
}

export const ANNUAL_DISCOUNT = 0.2

export const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    pitch: 'For trying out the hiring desk.',
    monthlyPrice: 0,
    annualMonthlyPrice: 0,
    features: [
      { label: 'Active job posts', included: '3' },
      { label: 'Featured posts per month', included: false },
      { label: 'AI screening', included: false },
      { label: 'Candidate search', included: 'Basic' },
      { label: 'Team seats', included: '1' },
      { label: 'Support', included: 'Community' },
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    pitch: 'For teams hiring continuously.',
    monthlyPrice: 149,
    annualMonthlyPrice: 119,
    highlight: true,
    features: [
      { label: 'Active job posts', included: '15' },
      { label: 'Featured posts per month', included: '10' },
      { label: 'AI screening', included: true },
      { label: 'Candidate search', included: 'Advanced' },
      { label: 'Team seats', included: '5' },
      { label: 'Support', included: 'Priority email' },
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    pitch: 'For scaling hiring org-wide.',
    monthlyPrice: null,
    annualMonthlyPrice: null,
    custom: true,
    features: [
      { label: 'Active job posts', included: 'Unlimited' },
      { label: 'Featured posts per month', included: 'Unlimited' },
      { label: 'AI screening', included: 'Advanced + custom criteria' },
      { label: 'Candidate search', included: 'Advanced + saved filters' },
      { label: 'Team seats', included: 'Unlimited' },
      { label: 'Support', included: 'Dedicated manager' },
    ],
  },
]

export interface Subscription {
  planId: string
  cycle: BillingCycle
  /** ISO date — next renewal for paid plans. */
  renewsOn: string
  startedOn: string
}

export const SUBSCRIPTION: Subscription = {
  planId: 'growth',
  cycle: 'MONTHLY',
  renewsOn: '2026-01-12',
  startedOn: '2025-06-12',
}

export interface Credits {
  /** Featured-post credits included with the current plan each month. */
  included: number
  used: number
  /** `Instant` — when the balance resets. */
  resetsOn: string
}

export const CREDITS: Credits = {
  included: 10,
  used: 6,
  resetsOn: '2026-01-12',
}

export interface PaymentMethod {
  brand: string
  last4: string
  expiresOn: string
  isDefault: boolean
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { brand: 'Visa', last4: '4242', expiresOn: '08/27', isDefault: true },
]

export interface Invoice {
  id: string
  number: string
  /** ISO date the invoice was issued. */
  issuedOn: string
  description: string
  amount: number
  status: 'PAID' | 'DUE' | 'REFUNDED'
}

export const INVOICES: Invoice[] = [
  {
    id: 'inv-6',
    number: 'INV-2025-0112',
    issuedOn: '2025-12-12',
    description: 'Growth plan — monthly (Dec 12 – Jan 11)',
    amount: 149,
    status: 'PAID',
  },
  {
    id: 'inv-5',
    number: 'INV-2025-0104',
    issuedOn: '2025-11-12',
    description: 'Growth plan — monthly (Nov 12 – Dec 11)',
    amount: 149,
    status: 'PAID',
  },
  {
    id: 'inv-4',
    number: 'INV-2025-0096',
    issuedOn: '2025-10-12',
    description: 'Growth plan — monthly (Oct 12 – Nov 11)',
    amount: 149,
    status: 'PAID',
  },
  {
    id: 'inv-3',
    number: 'INV-2025-0087',
    issuedOn: '2025-09-12',
    description: 'Growth plan — monthly (Sep 12 – Oct 11)',
    amount: 149,
    status: 'PAID',
  },
]

// --- Helpers ----------------------------------------------------------------

export function planById(planId: string): Plan | undefined {
  return PLANS.find((plan) => plan.id === planId)
}

/** Per-month price for a plan under a billing cycle; null = custom. */
export function planPrice(plan: Plan, cycle: BillingCycle): number | null {
  if (plan.custom) return null
  return cycle === 'ANNUAL' ? plan.annualMonthlyPrice : plan.monthlyPrice
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatBillingDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}
