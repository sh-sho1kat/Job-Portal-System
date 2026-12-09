import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight02Icon,
  Briefcase01Icon,
  Building02Icon,
  CallIcon,
  CheckmarkBadge04Icon,
  Delete02Icon,
  Globe02Icon,
  LinkSquare01Icon,
  Mail01Icon,
  MapPinIcon,
  UserMultipleIcon,
  PencilEdit02Icon,
  PlusSignIcon,
} from '@hugeicons/core-free-icons'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  COMPANY,
  INDUSTRY_LABEL,
  PLATFORM_LABEL,
  SIZE_LABEL,
  SOCIAL_LINKS_MAX,
  STATUS_LABEL,
  TYPE_LABEL,
  formatCompanyDate,
  initialsOf,
} from './data'
import type { CompanyLocation, CompanyProfile, CompanyUpdate } from './data'
import {
  AboutForm,
  DetailsForm,
  IdentityForm,
  LocationForm,
  SocialLinkForm,
} from './company-forms'

type Section = 'identity' | 'about' | 'details' | 'social' | 'locations' | null

function SectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card variant="raised" className="gap-0 py-0">
      <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && (
          <div className="col-start-2 row-span-2 row-start-1 self-start justify-self-end">{action}</div>
        )}
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-4 md:px-6">{children}</CardContent>
    </Card>
  )
}

function EditButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button variant="soft" size="sm" onClick={onClick} className="shrink-0">
      <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} data-icon="inline-start" />
      {label}
    </Button>
  )
}

function FactTile({
  icon,
  label,
  value,
  href,
}: {
  icon: typeof Mail01Icon
  label: string
  value?: string
  href?: string
}) {
  const content = value?.trim()
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] px-3.5 py-3 shadow-[var(--neu-shadow-inset-sm)]">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-raised)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-raised-sm)]"
      >
        <HugeiconsIcon icon={icon} strokeWidth={1.8} className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[var(--muted-foreground)]">{label}</p>
        {content ? (
          href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 flex min-w-0 items-center gap-1 truncate text-[13px] font-medium text-[var(--foreground)] outline-hidden transition-colors duration-[var(--neu-duration)] hover:text-[var(--neu-accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none"
            >
              <span className="truncate">{content}</span>
              <HugeiconsIcon icon={ArrowUpRight02Icon} strokeWidth={2} aria-hidden="true" className="size-3 shrink-0" />
            </a>
          ) : (
            <p className="mt-0.5 truncate text-[13px] font-medium text-[var(--foreground)]">{content}</p>
          )
        ) : (
          <p className="mt-0.5 text-[13px] text-[var(--muted-foreground)]">Not set</p>
        )}
      </div>
    </div>
  )
}

/** Employer company profile — the record candidates see before applying,
 *  managed here section by section. State is local until the company-service
 *  is wired; every mutation below is the seam for its endpoint. */
export function EmployerCompanyPage() {
  const [company, setCompany] = React.useState<CompanyProfile>(COMPANY)
  const [openSection, setOpenSection] = React.useState<Section>(null)
  const [editingLocationId, setEditingLocationId] = React.useState<string | null>(null)

  /** `PUT /api/companies/{id}` (`UpdateCompanyRequest`). */
  const updateCompany = (patch: Partial<CompanyUpdate>) => {
    setCompany((current) => ({ ...current, ...patch, updatedAt: new Date().toISOString() }))
    setOpenSection(null)
  }

  /** `POST /api/companies/{companyId}/locations` (`LocationRequest`). */
  const addLocation = (location: Omit<CompanyLocation, 'id'> & { id?: string }) => {
    setCompany((current) => {
      const id = location.id ?? `loc-${Date.now()}`
      const next = current.locations
        .map((existing) =>
          location.headquarters ? { ...existing, headquarters: false } : existing,
        )
        .concat(
          location.id
            ? []
            : [{ ...location, id, headquarters: location.headquarters } as CompanyLocation],
        )
      return { ...current, locations: next }
    })
    setOpenSection(null)
    setEditingLocationId(null)
  }

  /** `PUT /api/companies/{companyId}/locations/{locationId}`. */
  const updateLocation = (location: Omit<CompanyLocation, 'id'> & { id?: string }) => {
    setCompany((current) => ({
      ...current,
      locations: current.locations.map((existing) =>
        existing.id === location.id
          ? { ...existing, ...location, headquarters: location.headquarters }
          : location.headquarters
            ? { ...existing, headquarters: false }
            : existing,
      ),
    }))
    setOpenSection(null)
    setEditingLocationId(null)
  }

  /** `DELETE /api/companies/{companyId}/locations/{locationId}`. */
  const deleteLocation = (id: string) => {
    setCompany((current) => ({
      ...current,
      locations: current.locations.filter((existing) => existing.id !== id),
    }))
  }

  const submitLocation = (location: Omit<CompanyLocation, 'id'> & { id?: string }) => {
    if (location.id) updateLocation(location)
    else addLocation(location)
  }

  const verified = company.companyStatus === 'ACTIVE'
  const hq = company.locations.find((location) => location.headquarters)

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      {/* Hero — cover band, logo plate, name + verification, public URL. */}
      <Card variant="raised" className="gap-0 overflow-hidden py-0">
        {openSection === 'identity' ? (
          <CardContent className="px-5 py-5 md:px-6">
            <IdentityForm company={company} onSubmit={updateCompany} onCancel={() => setOpenSection(null)} />
          </CardContent>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="h-24 w-full [background-image:var(--neu-fill-primary)] sm:h-28"
              style={
                company.coverImageUrl
                  ? {
                      backgroundImage: `url(${company.coverImageUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : undefined
              }
            />
            <CardContent className="px-5 pb-5 md:px-6">
              <div className="-mt-9 flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-end gap-3.5">
                  <span
                    aria-hidden="true"
                    className="flex size-16 shrink-0 items-center justify-center rounded-[var(--neu-radius-surface)] bg-[var(--neu-surface)] text-lg font-bold tracking-tight text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-plate)] ring-4 ring-[var(--neu-surface)]"
                    style={
                      company.logoUrl
                        ? {
                            backgroundImage: `url(${company.logoUrl})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : undefined
                    }
                  >
                    {!company.logoUrl && initialsOf(company.name)}
                  </span>
                  <div className="min-w-0 pb-0.5">
                    <h1 className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[24px] font-bold leading-tight tracking-[-0.03em] text-[var(--foreground)] md:text-[28px]">
                      <span className="truncate">{company.name}</span>
                      {verified && (
                        <HugeiconsIcon
                          icon={CheckmarkBadge04Icon}
                          strokeWidth={2}
                          role="img"
                          aria-label="Verified company"
                          className="size-5 shrink-0 text-[var(--neu-accent-ink)]"
                        />
                      )}
                    </h1>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-[var(--muted-foreground)]">
                      <HugeiconsIcon icon={Globe02Icon} strokeWidth={1.8} aria-hidden="true" className="size-3" />
                      hirely.com/companies/{company.slug}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge
                    variant={verified ? 'success' : 'soft'}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  >
                    {STATUS_LABEL[company.companyStatus]}
                  </Badge>
                  <EditButton label="Edit" onClick={() => setOpenSection('identity')} />
                </div>
              </div>
              {company.tagline && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--foreground)]">
                  {company.tagline}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--muted-foreground)]">
                <span className="flex items-center gap-1">
                  <HugeiconsIcon icon={Building02Icon} strokeWidth={1.8} aria-hidden="true" className="size-3.5" />
                  {INDUSTRY_LABEL[company.industryType]}
                </span>
                <span>{SIZE_LABEL[company.companySize]}</span>
                {company.foundingYear && <span>Founded {company.foundingYear}</span>}
                {hq && (
                  <span className="flex items-center gap-1">
                    <HugeiconsIcon icon={MapPinIcon} strokeWidth={1.8} aria-hidden="true" className="size-3.5" />
                    HQ {hq.city}, {hq.state ? `${hq.state}, ` : ''}{hq.country}
                  </span>
                )}
                {verified && company.verifiedAt && <span>Verified {formatCompanyDate(company.verifiedAt)}</span>}
              </div>
            </CardContent>
          </>
        )}
      </Card>

      <div className="mt-5 flex flex-col gap-5">
        {/* About — the long description. */}
        <SectionCard
          title="About"
          description="What candidates read on your public page."
          action={
            openSection === 'about' ? undefined : (
              <EditButton label="Edit" onClick={() => setOpenSection('about')} />
            )
          }
        >
          {openSection === 'about' ? (
            <AboutForm company={company} onSubmit={updateCompany} onCancel={() => setOpenSection(null)} />
          ) : company.description ? (
            <p className="max-w-3xl whitespace-pre-line text-[13.5px] leading-relaxed text-[var(--foreground)]">
              {company.description}
            </p>
          ) : (
            <p className="text-[13px] leading-relaxed text-[var(--muted-foreground)]">
              No description yet — tell candidates what you build, who you serve, and how you
              work.
            </p>
          )}
        </SectionCard>

        {/* Contact & classification — fact tiles. */}
        <SectionCard
          title="Contact & details"
          description="How candidates reach you, and how the company is classified."
          action={
            openSection === 'details' ? undefined : (
              <EditButton label="Edit" onClick={() => setOpenSection('details')} />
            )
          }
        >
          {openSection === 'details' ? (
            <DetailsForm company={company} onSubmit={updateCompany} onCancel={() => setOpenSection(null)} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <FactTile
                icon={Globe02Icon}
                label="Website"
                value={company.website}
                href={company.website}
              />
              <FactTile icon={Mail01Icon} label="Email" value={company.email} href={company.email ? `mailto:${company.email}` : undefined} />
              <FactTile icon={CallIcon} label="Phone" value={company.phone} />
              <FactTile
                icon={UserMultipleIcon}
                label="Company size"
                value={SIZE_LABEL[company.companySize]}
              />
              <FactTile icon={Briefcase01Icon} label="Company type" value={TYPE_LABEL[company.companyType]} />
              <FactTile
                icon={Building02Icon}
                label="Industry"
                value={INDUSTRY_LABEL[company.industryType]}
              />
            </div>
          )}
        </SectionCard>

        {/* Social links — add / remove, capped at ten by the backend. */}
        <SectionCard
          title="Social links"
          description={`Shown on your public page — up to ${SOCIAL_LINKS_MAX}.`}
          action={
            openSection === 'social' ? undefined : (
              <Button
                variant="soft"
                size="sm"
                onClick={() => setOpenSection('social')}
                disabled={company.socialLinks.length >= SOCIAL_LINKS_MAX}
                className="shrink-0"
              >
                <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} data-icon="inline-start" />
                Add link
              </Button>
            )
          }
        >
          {openSection === 'social' && (
            <div className="mb-4 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface-soft)] p-4">
              <SocialLinkForm
                usedPlatforms={company.socialLinks.map((link) => link.platform)}
                onAdd={(link) => updateCompany({ socialLinks: [...company.socialLinks, link] })}
                onCancel={() => setOpenSection(null)}
              />
            </div>
          )}
          {company.socialLinks.length > 0 ? (
            <ul className="flex flex-col">
              {company.socialLinks.map((link, index) => (
                <li key={link.platform}>
                  <div className="flex items-center gap-3 px-1 py-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]"
                    >
                      <HugeiconsIcon icon={LinkSquare01Icon} strokeWidth={1.8} className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[var(--foreground)]">
                        {PLATFORM_LABEL[link.platform]}
                      </p>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 flex min-w-0 items-center gap-1 text-[11.5px] text-[var(--muted-foreground)] outline-hidden transition-colors duration-[var(--neu-duration)] hover:text-[var(--neu-accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)] motion-reduce:transition-none"
                      >
                        <span className="truncate">{link.url}</span>
                        <HugeiconsIcon icon={ArrowUpRight02Icon} strokeWidth={2} aria-hidden="true" className="size-3 shrink-0" />
                      </a>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${PLATFORM_LABEL[link.platform]} link`}
                      onClick={() =>
                        updateCompany({
                          socialLinks: company.socialLinks.filter((existing) => existing.platform !== link.platform),
                        })
                      }
                      className="size-8 shrink-0 text-[var(--muted-foreground)] hover:text-[color:var(--destructive)]"
                    >
                      <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                  {index < company.socialLinks.length - 1 && (
                    <div className="border-b border-dashed border-[color:var(--border)]" />
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] leading-relaxed text-[var(--muted-foreground)]">
              No social links yet — add LinkedIn, GitHub or any other profile.
            </p>
          )}
        </SectionCard>

        {/* Locations — own CRUD endpoints on the backend, own editor here. */}
        <SectionCard
          title="Locations"
          description="Where candidates work — mark one as the headquarters."
          action={
            openSection === 'locations' ? undefined : (
              <Button
                variant="soft"
                size="sm"
                onClick={() => {
                  setEditingLocationId(null)
                  setOpenSection('locations')
                }}
                className="shrink-0"
              >
                <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} data-icon="inline-start" />
                Add location
              </Button>
            )
          }
        >
          {openSection === 'locations' && (
            <div className="mb-4 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface-soft)] p-4">
              <p className="mb-3 text-[12px] font-semibold text-[var(--muted-foreground)]">
                {editingLocationId ? 'Edit location' : 'Add a location'}
              </p>
              <LocationForm
                initial={company.locations.find((location) => location.id === editingLocationId)}
                onSubmit={submitLocation}
                onCancel={() => {
                  setOpenSection(null)
                  setEditingLocationId(null)
                }}
              />
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {company.locations.map((location) => (
              <LocationTile
                key={location.id}
                location={location}
                onEdit={() => {
                  setEditingLocationId(location.id)
                  setOpenSection('locations')
                }}
                onDelete={() => deleteLocation(location.id)}
              />
            ))}
            {company.locations.length === 0 && (
              <p className="text-[13px] leading-relaxed text-[var(--muted-foreground)]">
                No locations yet — add at least one so candidates know where they'd work.
              </p>
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

function LocationTile({
  location,
  onEdit,
  onDelete,
}: {
  location: CompanyLocation
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] p-4 shadow-[var(--neu-shadow-inset-sm)]">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--foreground)]">
            <HugeiconsIcon icon={MapPinIcon} strokeWidth={1.8} aria-hidden="true" className="size-3.5 shrink-0 text-[var(--neu-accent-ink)]" />
            <span className="truncate">{location.label || `${location.city} office`}</span>
          </p>
          {location.addressLine && (
            <p className="mt-0.5 truncate text-[12px] text-[var(--muted-foreground)]">
              {location.addressLine}
            </p>
          )}
          <p className="mt-0.5 truncate text-[12px] text-[var(--muted-foreground)]">
            {[location.city, location.state, location.country].filter(Boolean).join(', ')}
            {location.postalCode ? ` · ${location.postalCode}` : ''}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${location.label || location.city} location`}
            onClick={onEdit}
            className="size-8 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${location.label || location.city} location`}
            onClick={onDelete}
            className="size-8 text-[var(--muted-foreground)] hover:text-[color:var(--destructive)]"
          >
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
      {location.headquarters && (
        <Badge variant="primary" className="w-fit rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold">
          Headquarters
        </Badge>
      )}
    </div>
  )
}
