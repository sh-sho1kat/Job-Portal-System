import * as React from 'react'

import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectItem } from '@/components/ui/select'
import {
  DESCRIPTION_MAX,
  EMAIL_PATTERN,
  FOUNDED_MAX,
  FOUNDED_MIN,
  HTTP_URL_PATTERN,
  INDUSTRY_LABEL,
  INDUSTRY_ORDER,
  NAME_MAX,
  PHONE_MAX,
  PLATFORM_LABEL,
  PLATFORM_ORDER,
  SIZE_LABEL,
  SIZE_ORDER,
  TAGLINE_MAX,
  TYPE_LABEL,
  TYPE_ORDER,
  URL_MAX,
} from './data'
import type {
  CompanyLocation,
  CompanyProfile,
  CompanySocialLink,
  SocialPlatform,
} from './data'

function RequiredStar() {
  return (
    <span aria-hidden="true" className="text-[color:var(--destructive)]">
      {' '}*
    </span>
  )
}

function FormActions({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" variant="primary">
        Save changes
      </Button>
    </div>
  )
}

type IdentityDraft = { name: string; tagline: string; logoUrl: string; coverImageUrl: string }

/** Hero identity — name (required), tagline, and the two image URLs. */
export function IdentityForm({
  company,
  onSubmit,
  onCancel,
}: {
  company: CompanyProfile
  onSubmit: (patch: Partial<CompanyProfile>) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = React.useState<IdentityDraft>({
    name: company.name,
    tagline: company.tagline ?? '',
    logoUrl: company.logoUrl ?? '',
    coverImageUrl: company.coverImageUrl ?? '',
  })
  const set = (key: keyof IdentityDraft, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }))
  const nameValid = draft.name.trim().length > 0 && draft.name.length <= NAME_MAX
  const taglineValid = draft.tagline.length <= TAGLINE_MAX
  const logoValid = draft.logoUrl === '' || (HTTP_URL_PATTERN.test(draft.logoUrl) && draft.logoUrl.length <= URL_MAX)
  const coverValid =
    draft.coverImageUrl === '' ||
    (HTTP_URL_PATTERN.test(draft.coverImageUrl) && draft.coverImageUrl.length <= URL_MAX)
  const valid = nameValid && taglineValid && logoValid && coverValid

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!valid) return
        onSubmit({
          ...draft,
          name: draft.name.trim(),
          tagline: draft.tagline.trim() || undefined,
          logoUrl: draft.logoUrl.trim() || undefined,
          coverImageUrl: draft.coverImageUrl.trim() || undefined,
        })
      }}
      className="flex min-w-0 flex-col gap-4"
    >
      <Field>
        <FieldLabel htmlFor="cp-name">
          Company name<RequiredStar />
        </FieldLabel>
        <Input
          id="cp-name"
          value={draft.name}
          maxLength={NAME_MAX}
          required
          onChange={(event) => set('name', event.target.value)}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="cp-tagline">Tagline</FieldLabel>
        <Input
          id="cp-tagline"
          value={draft.tagline}
          maxLength={TAGLINE_MAX}
          placeholder="One line on what you build"
          onChange={(event) => set('tagline', event.target.value)}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="cp-logo">Logo URL</FieldLabel>
          <Input
            id="cp-logo"
            type="url"
            value={draft.logoUrl}
            maxLength={URL_MAX}
            placeholder="https://…/logo.png"
            onChange={(event) => set('logoUrl', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-cover">Cover image URL</FieldLabel>
          <Input
            id="cp-cover"
            type="url"
            value={draft.coverImageUrl}
            maxLength={URL_MAX}
            placeholder="https://…/cover.jpg"
            onChange={(event) => set('coverImageUrl', event.target.value)}
          />
        </Field>
      </div>
      <FormActions onCancel={onCancel} />
    </form>
  )
}

/** The long "About" text — 5,000 characters with a live counter. */
export function AboutForm({
  company,
  onSubmit,
  onCancel,
}: {
  company: CompanyProfile
  onSubmit: (patch: Partial<CompanyProfile>) => void
  onCancel: () => void
}) {
  const [description, setDescription] = React.useState(company.description ?? '')

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit({ description: description.trim() || undefined })
      }}
      className="flex min-w-0 flex-col gap-4"
    >
      <Field>
        <FieldLabel htmlFor="cp-description">About the company</FieldLabel>
        <textarea
          id="cp-description"
          value={description}
          maxLength={DESCRIPTION_MAX}
          rows={8}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What you build, who you serve, and how you work."
          className="w-full min-w-0 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] px-3 py-2.5 text-[13px] leading-relaxed text-[var(--foreground)] shadow-[var(--neu-shadow-inset-sm)] outline-hidden placeholder:text-[var(--muted-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]"
        />
        <p className="text-[11px] tabular-nums text-[var(--muted-foreground)]">
          {description.length.toLocaleString()} / {DESCRIPTION_MAX.toLocaleString()} characters
        </p>
      </Field>
      <FormActions onCancel={onCancel} />
    </form>
  )
}

type DetailsDraft = {
  website: string
  email: string
  phone: string
  foundingYear: number | undefined
  companySize: CompanyProfile['companySize']
  companyType: CompanyProfile['companyType']
  industryType: CompanyProfile['industryType']
}

/** Contact channels and classification — the enum fields are required by
 *  `UpdateCompanyRequest` (@NotNull), so they always carry a value. */
export function DetailsForm({
  company,
  onSubmit,
  onCancel,
}: {
  company: CompanyProfile
  onSubmit: (patch: Partial<CompanyProfile>) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = React.useState<DetailsDraft>({
    website: company.website ?? '',
    email: company.email ?? '',
    phone: company.phone ?? '',
    foundingYear: company.foundingYear,
    companySize: company.companySize,
    companyType: company.companyType,
    industryType: company.industryType,
  })
  const set = <K extends keyof DetailsDraft>(key: K, value: DetailsDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  const yearNumber = draft.foundingYear === undefined ? undefined : Number(draft.foundingYear)
  const websiteValid = draft.website === '' || HTTP_URL_PATTERN.test(draft.website)
  const emailValid = draft.email === '' || EMAIL_PATTERN.test(draft.email)
  const yearValid =
    yearNumber === undefined ||
    (Number.isInteger(yearNumber) && yearNumber >= FOUNDED_MIN && yearNumber <= FOUNDED_MAX)
  const valid = websiteValid && emailValid && yearValid

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!valid) return
        onSubmit({
          ...draft,
          website: draft.website.trim() || undefined,
          email: draft.email.trim() || undefined,
          phone: draft.phone.trim() || undefined,
          foundingYear: yearNumber,
        })
      }}
      className="flex min-w-0 flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="cp-website">Website</FieldLabel>
          <Input
            id="cp-website"
            type="url"
            value={draft.website}
            maxLength={URL_MAX}
            placeholder="https://company.com"
            onChange={(event) => set('website', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-email">Contact email</FieldLabel>
          <Input
            id="cp-email"
            type="email"
            value={draft.email}
            placeholder="careers@company.com"
            onChange={(event) => set('email', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-phone">Phone</FieldLabel>
          <Input
            id="cp-phone"
            type="tel"
            value={draft.phone}
            maxLength={PHONE_MAX}
            placeholder="+1 512 555 0148"
            onChange={(event) => set('phone', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-founded">Founded year</FieldLabel>
          <Input
            id="cp-founded"
            type="number"
            min={FOUNDED_MIN}
            max={FOUNDED_MAX}
            value={draft.foundingYear ?? ''}
            onChange={(event) =>
              set('foundingYear', event.target.value === '' ? undefined : Number(event.target.value))
            }
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field>
          <FieldLabel htmlFor="cp-size">
            Company size<RequiredStar />
          </FieldLabel>
          <Select
            id="cp-size"
            value={draft.companySize}
            onChange={(event) => set('companySize', event.target.value as CompanyProfile['companySize'])}
          >
            {SIZE_ORDER.map((size) => (
              <SelectItem key={size} value={size}>
                {SIZE_LABEL[size]}
              </SelectItem>
            ))}
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-type">
            Company type<RequiredStar />
          </FieldLabel>
          <Select
            id="cp-type"
            value={draft.companyType}
            onChange={(event) => set('companyType', event.target.value as CompanyProfile['companyType'])}
          >
            {TYPE_ORDER.map((type) => (
              <SelectItem key={type} value={type}>
                {TYPE_LABEL[type]}
              </SelectItem>
            ))}
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-industry">
            Industry<RequiredStar />
          </FieldLabel>
          <Select
            id="cp-industry"
            value={draft.industryType}
            onChange={(event) =>
              set('industryType', event.target.value as CompanyProfile['industryType'])
            }
          >
            {INDUSTRY_ORDER.map((industry) => (
              <SelectItem key={industry} value={industry}>
                {INDUSTRY_LABEL[industry]}
              </SelectItem>
            ))}
          </Select>
        </Field>
      </div>
      <FormActions onCancel={onCancel} />
    </form>
  )
}

/** One new social link — platform + http(s) URL, capped at 10 links. */
export function SocialLinkForm({
  usedPlatforms,
  onAdd,
  onCancel,
}: {
  usedPlatforms: SocialPlatform[]
  onAdd: (link: CompanySocialLink) => void
  onCancel: () => void
}) {
  const free = PLATFORM_ORDER.filter((platform) => !usedPlatforms.includes(platform))
  const [platform, setPlatform] = React.useState<SocialPlatform>(free[0] ?? 'LINKEDIN')
  const [url, setUrl] = React.useState('')
  const urlValid = HTTP_URL_PATTERN.test(url) && url.length <= URL_MAX

  if (free.length === 0) {
    return (
      <p className="text-[13px] text-[var(--muted-foreground)]">
        All supported platforms are linked — remove one to add a different URL.
      </p>
    )
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!urlValid) return
        onAdd({ platform, url: url.trim() })
      }}
      className="grid gap-3 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto] sm:items-end"
    >
      <Field>
        <FieldLabel htmlFor="cp-social-platform">Platform</FieldLabel>
        <Select
          id="cp-social-platform"
          value={platform}
          onChange={(event) => setPlatform(event.target.value as SocialPlatform)}
        >
          {free.map((option) => (
            <SelectItem key={option} value={option}>
              {PLATFORM_LABEL[option]}
            </SelectItem>
          ))}
        </Select>
      </Field>
      <Field>
        <FieldLabel htmlFor="cp-social-url">
          URL<RequiredStar />
        </FieldLabel>
        <Input
          id="cp-social-url"
          type="url"
          value={url}
          maxLength={URL_MAX}
          required
          placeholder="https://…"
          onChange={(event) => setUrl(event.target.value)}
        />
      </Field>
      <div className="flex items-center gap-2 sm:pb-0.5">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!urlValid}>
          Add link
        </Button>
      </div>
    </form>
  )
}

/** Add or edit one location. Editing keeps the location's id; adding lets the
 *  caller assign it. Setting headquarters mirrors the backend's rule: the
 *  previous headquarters gets demoted. */
export function LocationForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: CompanyLocation
  onSubmit: (location: Omit<CompanyLocation, 'id'> & { id?: string }) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = React.useState({
    label: initial?.label ?? '',
    addressLine: initial?.addressLine ?? '',
    city: initial?.city ?? '',
    state: initial?.state ?? '',
    country: initial?.country ?? '',
    postalCode: initial?.postalCode ?? '',
    headquarters: initial?.headquarters ?? false,
  })
  const set = (key: keyof typeof draft, value: string | boolean) =>
    setDraft((current) => ({ ...current, [key]: value }))
  const valid = draft.city.trim().length > 0 && draft.country.trim().length > 0

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!valid) return
        onSubmit({
          ...(initial ? { id: initial.id } : {}),
          label: draft.label.trim() || undefined,
          addressLine: draft.addressLine.trim() || undefined,
          city: draft.city.trim(),
          state: draft.state.trim() || undefined,
          country: draft.country.trim(),
          postalCode: draft.postalCode.trim() || undefined,
          headquarters: draft.headquarters,
        })
      }}
      className="flex min-w-0 flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="cp-loc-label">Label</FieldLabel>
          <Input
            id="cp-loc-label"
            value={draft.label}
            maxLength={100}
            placeholder="Headquarters, Austin office…"
            onChange={(event) => set('label', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-loc-address">Street address</FieldLabel>
          <Input
            id="cp-loc-address"
            value={draft.addressLine}
            maxLength={255}
            placeholder="2100 Congress Ave, Suite 400"
            onChange={(event) => set('addressLine', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-loc-city">
            City<RequiredStar />
          </FieldLabel>
          <Input
            id="cp-loc-city"
            value={draft.city}
            maxLength={100}
            required
            onChange={(event) => set('city', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-loc-state">State / region</FieldLabel>
          <Input
            id="cp-loc-state"
            value={draft.state}
            maxLength={100}
            onChange={(event) => set('state', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-loc-country">
            Country<RequiredStar />
          </FieldLabel>
          <Input
            id="cp-loc-country"
            value={draft.country}
            maxLength={100}
            required
            onChange={(event) => set('country', event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="cp-loc-zip">Postal code</FieldLabel>
          <Input
            id="cp-loc-zip"
            value={draft.postalCode}
            maxLength={20}
            onChange={(event) => set('postalCode', event.target.value)}
          />
        </Field>
      </div>
      <label className="flex w-fit cursor-pointer items-center gap-2 text-[13px] text-[var(--foreground)]">
        <input
          type="checkbox"
          checked={draft.headquarters}
          onChange={(event) => set('headquarters', event.target.checked)}
          className="size-4 accent-[color:var(--primary)]"
        />
        This is the headquarters
      </label>
      <FormActions onCancel={onCancel} />
    </form>
  )
}
