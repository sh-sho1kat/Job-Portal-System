import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowUpRight02Icon,
  Mail01Icon,
  TrashIcon,
} from '@hugeicons/core-free-icons'
import { Link, useNavigate } from 'react-router-dom'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonClassName } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select as SelectField, SelectItem as SelectItemField } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { EMPLOYER } from '@/features/employer/dashboard/data'
import { signOut } from '@/features/user/profile/data'
import { cn } from '@/lib/utils'
import {
  NOTIFICATION_DEFAULTS,
  NOTIFICATION_META,
  TEAM_MEMBERS,
  TEAM_ROLE_LABEL,
  TEAM_ROLE_ORDER,
} from './data'
import type { NotificationPrefs, TeamMember, TeamRole } from './data'

function SettingsRow({
  title,
  detail,
  control,
}: {
  title: string
  detail: string
  control: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[var(--foreground)]">{title}</p>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--muted-foreground)]">{detail}</p>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  )
}

/** Employer workspace settings — account pointer, hiring notifications,
 *  team roster, and session. The account itself lives in the user-service
 *  (`/profile`); notifications and team access are local until endpoints
 *  exist. */
export function EmployerSettingsPage() {
  const navigate = useNavigate()
  const [prefs, setPrefs] = React.useState<NotificationPrefs>(NOTIFICATION_DEFAULTS)
  const [members, setMembers] = React.useState<TeamMember[]>(TEAM_MEMBERS)
  const [inviteEmail, setInviteEmail] = React.useState('')
  const [inviteRole, setInviteRole] = React.useState<TeamRole>('RECRUITER')
  const [inviteError, setInviteError] = React.useState<string | null>(null)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const invite = (event: React.FormEvent) => {
    event.preventDefault()
    const email = inviteEmail.trim().toLowerCase()
    if (!email) return
    if (members.some((member) => member.email.toLowerCase() === email)) {
      setInviteError('This email is already on the team.')
      return
    }
    setMembers((current) => [
      ...current,
      {
        id: `tm-${Date.now()}`,
        name: email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email,
        role: inviteRole,
        pending: true,
      },
    ])
    setInviteEmail('')
    setInviteError(null)
  }

  const removeMember = (id: string) =>
    setMembers((current) => current.filter((member) => member.id !== id))

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-7 md:px-6 lg:px-8 lg:pt-9">
      <header className="max-w-2xl">
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.035em] text-[var(--foreground)] md:text-[34px]">
          Settings
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
          Your account, hiring notifications, and the people who share this workspace.
        </p>
      </header>

      <div className="mt-6 flex flex-col gap-5">
        {/* Account — the record lives in the user-service; manage it at /profile. */}
        <Card variant="raised" className="gap-0 py-0">
          <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
            <CardTitle>Account</CardTitle>
            <CardDescription>Identity, password, and session security live in your account.</CardDescription>
            <div className="col-start-2 row-span-2 row-start-1 self-start justify-self-end">
              <Link
                to="/profile"
                className={buttonClassName({
                  variant: 'soft',
                  size: 'sm',
                  className: 'shrink-0',
                })}
              >
                Manage account
                <HugeiconsIcon icon={ArrowUpRight02Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="px-5 pb-5 pt-4 md:px-6">
            <div className="flex min-w-0 flex-wrap items-center gap-4">
              <Avatar size="lg">
                <AvatarFallback className="text-sm font-bold text-[var(--neu-accent-ink)]">
                  {EMPLOYER.user.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  {EMPLOYER.user.firstName} {EMPLOYER.user.lastName}
                </p>
                <p className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">
                  {EMPLOYER.user.role}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hiring notifications. */}
        <Card variant="raised" className="gap-0 py-0">
          <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
            <CardTitle>Hiring notifications</CardTitle>
            <CardDescription>Choose what lands in your inbox.</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-2 pt-0 md:px-6">
            <div className="divide-y divide-dashed divide-[color:var(--border)]">
              {NOTIFICATION_META.map((item) => (
                <SettingsRow
                  key={item.key}
                  title={item.title}
                  detail={item.detail}
                  control={
                    <Switch
                      checked={prefs[item.key]}
                      onCheckedChange={(checked) =>
                        setPrefs((current) => ({ ...current, [item.key]: checked }))
                      }
                      aria-label={item.title}
                    />
                  }
                />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Team access — roster, invites, roles. */}
        <Card variant="raised" className="gap-0 overflow-hidden py-0">
          <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
            <CardTitle>Team access</CardTitle>
            <CardDescription>People who can post jobs and review applications.</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5 pt-2 md:px-6">
            <ul className="flex flex-col">
              {members.map((member, index) => (
                <li key={member.id}>
                  <div className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar size="sm" className="shrink-0">
                      <AvatarFallback
                        className={cn(
                          'text-[11px] font-bold',
                          member.isSelf
                            ? 'text-[var(--neu-accent-ink)]'
                            : 'text-[var(--muted-foreground)]',
                        )}
                      >
                        {member.name
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase())
                          .join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-semibold text-[var(--foreground)]">
                        <span className="truncate">{member.name}</span>
                        {member.isSelf && (
                          <span className="text-[10.5px] font-medium text-[var(--muted-foreground)]">(you)</span>
                        )}
                        {member.pending && (
                          <Badge variant="soft" className="rounded-full px-2 py-0.5 text-[10px] font-semibold">
                            Invite pending
                          </Badge>
                        )}
                      </p>
                      <p className="flex min-w-0 items-center gap-1 truncate text-[11.5px] text-[var(--muted-foreground)]">
                        <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.8} aria-hidden="true" className="size-3 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </p>
                    </div>
                    {member.isSelf ? (
                      <Badge variant="primary" className="shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold">
                        {TEAM_ROLE_LABEL[member.role]}
                      </Badge>
                    ) : (
                      <div className="flex shrink-0 items-center gap-2">
                        <SelectField
                          aria-label={`Role for ${member.name}`}
                          value={member.role}
                          onChange={(event) =>
                            setMembers((current) =>
                              current.map((existing) =>
                                existing.id === member.id
                                  ? { ...existing, role: event.target.value as TeamRole }
                                  : existing,
                              ),
                            )
                          }
                          className="h-9 w-40"
                        >
                          {TEAM_ROLE_ORDER.map((role) => (
                            <SelectItemField key={role} value={role}>
                              {TEAM_ROLE_LABEL[role]}
                            </SelectItemField>
                          ))}
                        </SelectField>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${member.name}`}
                          onClick={() => removeMember(member.id)}
                          className="size-8 text-[var(--muted-foreground)] hover:text-[color:var(--destructive)]"
                        >
                          <HugeiconsIcon icon={TrashIcon} strokeWidth={1.8} aria-hidden="true" className="size-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  {index < members.length - 1 && (
                    <div className="border-b border-dashed border-[color:var(--border)]" />
                  )}
                </li>
              ))}
            </ul>

            <form
              onSubmit={invite}
              className="mt-4 grid gap-3 rounded-[var(--neu-radius-control)] bg-[var(--neu-surface-soft)] p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,10rem)_auto] sm:items-end"
            >
              <Field>
                <FieldLabel htmlFor="st-invite-email">Invite by email</FieldLabel>
                <Input
                  id="st-invite-email"
                  type="email"
                  value={inviteEmail}
                  required
                  placeholder="teammate@company.com"
                  onChange={(event) => {
                    setInviteEmail(event.target.value)
                    setInviteError(null)
                  }}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="st-invite-role">Role</FieldLabel>
                <SelectField
                  id="st-invite-role"
                  value={inviteRole}
                  onChange={(event) => setInviteRole(event.target.value as TeamRole)}
                >
                  {TEAM_ROLE_ORDER.map((role) => (
                    <SelectItemField key={role} value={role}>
                      {TEAM_ROLE_LABEL[role]}
                    </SelectItemField>
                  ))}
                </SelectField>
              </Field>
              <div className="flex flex-col items-start gap-1 sm:pb-0.5">
                <Button type="submit" variant="primary" size="sm">
                  Send invite
                </Button>
                {inviteError && (
                  <p className="text-[11px] text-[color:var(--neu-error-text)]" role="alert">
                    {inviteError}
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Session — reuses the profile page's sign-out seam. */}
        <Card variant="raised" className="gap-0 py-0">
          <CardHeader className="px-5 pt-5 md:px-6 md:pt-6">
            <CardTitle>Session</CardTitle>
            <CardDescription>Sign out of this device, or manage account security.</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5 pt-4 md:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="soft" size="sm" onClick={() => void handleSignOut()}>
                Sign out
              </Button>
              <Link
                to="/profile"
                className={buttonClassName({
                  variant: 'ghost',
                  size: 'sm',
                  className: 'text-[var(--muted-foreground)]',
                })}
              >
                Change password &amp; account security
                <HugeiconsIcon icon={ArrowUpRight02Icon} strokeWidth={2} aria-hidden="true" className="size-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
