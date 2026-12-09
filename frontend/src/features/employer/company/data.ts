/**
 * Employer company profile — mirrors the company-service DTOs verified
 * against the gateway:
 *
 *   GET  /api/companies/my-company              → DetailedCompanyResponse
 *   PUT  /api/companies/{id}                    ← UpdateCompanyRequest
 *   GET  /api/companies/{companyId}/locations   → LocationResponse[]
 *   POST /api/companies/{companyId}/locations   ← LocationRequest
 *   PUT  /api/companies/{companyId}/locations/{locationId}
 *   DELETE /api/companies/{companyId}/locations/{locationId}
 *
 * Locations are intentionally NOT part of `UpdateCompanyRequest` — the
 * backend manages them through their own endpoints, and so does this page.
 * `companyStatus` / `verifiedAt` are backend-managed verification signals
 * and are display-only here.
 */

export type CompanyStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED'

export type CompanySize = 'MICRO' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE'

export type CompanyType =
  | 'STARTUP'
  | 'PRIVATE'
  | 'PUBLIC_LISTED'
  | 'GOVERNMENT'
  | 'NON_PROFIT'
  | 'EDUCATIONAL'

export type IndustryType =
  | 'TECHNOLOGY'
  | 'FINANCE_BANKING'
  | 'HEALTHCARE'
  | 'EDUCATION'
  | 'MANUFACTURING'
  | 'RETAIL_ECOMMERCE'
  | 'HOSPITALITY_TOURISM'
  | 'REAL_ESTATE'
  | 'MEDIA_ENTERTAINMENT'
  | 'TRANSPORTATION_LOGISTICS'
  | 'ENERGY_UTILITIES'
  | 'AGRICULTURE'
  | 'CONSULTING'
  | 'LEGAL'
  | 'TELECOMMUNICATIONS'
  | 'AUTOMOTIVE'
  | 'PHARMACEUTICAL'
  | 'CONSTRUCTION'
  | 'HUMAN_RESOURCES'
  | 'MARKETING_ADVERTISING'

export type SocialPlatform =
  | 'LINKEDIN'
  | 'TWITTER'
  | 'FACEBOOK'
  | 'GITHUB'
  | 'INSTAGRAM'
  | 'YOUTUBE'

export interface CompanySocialLink {
  platform: SocialPlatform
  /** http(s) URL, ≤ 500 chars (`SocialLinkRequest`). */
  url: string
}

export interface CompanyLocation {
  id: string
  label?: string
  addressLine?: string
  /** Required (`LocationRequest.city` is @NotBlank). */
  city: string
  state?: string
  /** Required (`LocationRequest.country` is @NotBlank). */
  country: string
  postalCode?: string
  /** true makes this the headquarters; the backend demotes any previous one. */
  headquarters: boolean
}

/** Mirrors `DetailedCompanyResponse` (and the `UpdateCompanyRequest` fields). */
export interface CompanyProfile {
  id: string
  name: string
  slug: string
  tagline?: string
  description?: string
  logoUrl?: string
  coverImageUrl?: string
  website?: string
  email?: string
  phone?: string
  foundingYear?: number
  companySize: CompanySize
  companyType: CompanyType
  industryType: IndustryType
  companyStatus: CompanyStatus
  socialLinks: CompanySocialLink[]
  locations: CompanyLocation[]
  /** `Instant` — set by the backend on verification; display-only. */
  verifiedAt?: string
  /** `Instant` — last update; display-only. */
  updatedAt?: string
}

/** The `UpdateCompanyRequest` field set — the PUT seam's payload. */
export type CompanyUpdate = Pick<
  CompanyProfile,
  | 'name'
  | 'tagline'
  | 'description'
  | 'logoUrl'
  | 'coverImageUrl'
  | 'website'
  | 'email'
  | 'phone'
  | 'foundingYear'
  | 'companySize'
  | 'companyType'
  | 'industryType'
  | 'socialLinks'
>

/** Demo record — swap for `GET /api/companies/my-company` when wired. */
export const COMPANY: CompanyProfile = {
  id: '1',
  name: 'Zosh Technologies Pvt. Ltd.',
  slug: 'zosh-technologies',
  tagline: 'Building scalable microservices & modern web apps.',
  description:
    'Zosh Technologies is a product engineering studio founded in 2016 in Austin, TX. We design and build distributed systems, data platforms, and modern web applications for clients across fintech, healthcare, and logistics — and we ship our own products too.\n\nOur engineering culture is small-team, high-ownership: every engineer talks to customers, ships to production in their first week, and helps shape the roadmap. Designers and engineers sit together, and everything we build starts as a one-page spec and a working prototype.',
  website: 'https://zoshtech.io',
  email: 'careers@zoshtech.io',
  phone: '+15125550148',
  foundingYear: 2016,
  companySize: 'MEDIUM',
  companyType: 'PRIVATE',
  industryType: 'TECHNOLOGY',
  companyStatus: 'ACTIVE',
  socialLinks: [
    { platform: 'LINKEDIN', url: 'https://www.linkedin.com/company/zosh-technologies' },
    { platform: 'GITHUB', url: 'https://github.com/zosh-technologies' },
    { platform: 'TWITTER', url: 'https://x.com/zoshtech' },
  ],
  locations: [
    {
      id: 'loc-1',
      label: 'Headquarters',
      addressLine: '2100 Congress Ave, Suite 400',
      city: 'Austin',
      state: 'TX',
      country: 'United States',
      postalCode: '78701',
      headquarters: true,
    },
    {
      id: 'loc-2',
      label: 'Dallas office',
      addressLine: '2401 Cedar Springs Rd',
      city: 'Dallas',
      state: 'TX',
      country: 'United States',
      postalCode: '75201',
      headquarters: false,
    },
  ],
  verifiedAt: '2025-03-14T10:00:00Z',
  updatedAt: '2025-11-20T09:12:00Z',
}

// --- Labels -----------------------------------------------------------------

export const SIZE_LABEL: Record<CompanySize, string> = {
  MICRO: 'Micro (1–10)',
  SMALL: 'Small (11–50)',
  MEDIUM: 'Medium (51–200)',
  LARGE: 'Large (201–1000)',
  ENTERPRISE: 'Enterprise (1000+)',
}

export const SIZE_ORDER: CompanySize[] = ['MICRO', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE']

export const TYPE_LABEL: Record<CompanyType, string> = {
  STARTUP: 'Startup',
  PRIVATE: 'Private company',
  PUBLIC_LISTED: 'Publicly listed',
  GOVERNMENT: 'Government',
  NON_PROFIT: 'Non-profit',
  EDUCATIONAL: 'Educational',
}

export const TYPE_ORDER: CompanyType[] = [
  'STARTUP',
  'PRIVATE',
  'PUBLIC_LISTED',
  'GOVERNMENT',
  'NON_PROFIT',
  'EDUCATIONAL',
]

export const INDUSTRY_LABEL: Record<IndustryType, string> = {
  TECHNOLOGY: 'Technology',
  FINANCE_BANKING: 'Finance & Banking',
  HEALTHCARE: 'Healthcare',
  EDUCATION: 'Education',
  MANUFACTURING: 'Manufacturing',
  RETAIL_ECOMMERCE: 'Retail & E-commerce',
  HOSPITALITY_TOURISM: 'Hospitality & Tourism',
  REAL_ESTATE: 'Real Estate',
  MEDIA_ENTERTAINMENT: 'Media & Entertainment',
  TRANSPORTATION_LOGISTICS: 'Transportation & Logistics',
  ENERGY_UTILITIES: 'Energy & Utilities',
  AGRICULTURE: 'Agriculture',
  CONSULTING: 'Consulting',
  LEGAL: 'Legal',
  TELECOMMUNICATIONS: 'Telecommunications',
  AUTOMOTIVE: 'Automotive',
  PHARMACEUTICAL: 'Pharmaceutical',
  CONSTRUCTION: 'Construction',
  HUMAN_RESOURCES: 'Human Resources',
  MARKETING_ADVERTISING: 'Marketing & Advertising',
}

export const INDUSTRY_ORDER = Object.keys(INDUSTRY_LABEL) as IndustryType[]

export const PLATFORM_LABEL: Record<SocialPlatform, string> = {
  LINKEDIN: 'LinkedIn',
  TWITTER: 'X (Twitter)',
  FACEBOOK: 'Facebook',
  GITHUB: 'GitHub',
  INSTAGRAM: 'Instagram',
  YOUTUBE: 'YouTube',
}

export const PLATFORM_ORDER = Object.keys(PLATFORM_LABEL) as SocialPlatform[]

export const STATUS_LABEL: Record<CompanyStatus, string> = {
  PENDING_VERIFICATION: 'Pending verification',
  ACTIVE: 'Verified',
  SUSPENDED: 'Suspended',
}

// --- Limits & patterns (mirroring the backend's bean validation) -----------

export const NAME_MAX = 150
export const TAGLINE_MAX = 255
export const DESCRIPTION_MAX = 5000
export const URL_MAX = 500
export const PHONE_MAX = 20
export const SOCIAL_LINKS_MAX = 10
export const FOUNDED_MIN = 1800
export const FOUNDED_MAX = 2100

/** `RegexPatterns.HTTP_URL`. */
export const HTTP_URL_PATTERN = /^https?:\/\/\S+$/
/** `RegexPatterns.EMAIL_REGEX`. */
export const EMAIL_PATTERN = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$/

// --- Helpers ----------------------------------------------------------------

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function formatCompanyDate(iso: string | undefined): string {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}
