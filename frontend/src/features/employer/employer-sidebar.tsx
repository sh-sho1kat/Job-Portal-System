import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AiBrain01Icon,
  Briefcase01Icon,
  Building02Icon,
  CheckmarkBadge04Icon,
  CreditCardIcon,
  DashboardSquare01Icon,
  LogOutIcon,
  Message01Icon,
  Settings02Icon,
  TaskAddIcon,
  UserCheckIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { BrandLogo } from '@/components/layout/brand-logo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuLink,
  useSidebar,
} from '@/components/ui/sidebar'
import { signOut } from '@/features/user/profile/data'
import { cn } from '@/lib/utils'
import { EMPLOYER } from './dashboard/data'
import { useUnreadMessageCount } from './messages/store'

interface NavItem {
  label: string
  to: string
  icon: typeof DashboardSquare01Icon
  end?: boolean
  badge?: number
}

const OVERVIEW_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/employer', icon: DashboardSquare01Icon, end: true },
]

const WORKSPACE_NAV: NavItem[] = [
  { label: 'All jobs', to: '/employer/jobs', icon: Briefcase01Icon, end: true },
  { label: 'Create job', to: '/employer/jobs/new', icon: TaskAddIcon },
  { label: 'Applications', to: '/employer/applications', icon: UserMultipleIcon, badge: 6 },
  { label: 'Candidates', to: '/employer/candidates', icon: UserCheckIcon },
]

const TOOLS_NAV: NavItem[] = [
  { label: 'AI screening', to: '/employer/ai-screening', icon: AiBrain01Icon },
  { label: 'Messages', to: '/employer/messages', icon: Message01Icon },
]

const COMPANY_NAV: NavItem[] = [
  { label: 'Company profile', to: '/employer/company', icon: Building02Icon },
  { label: 'Billing & plans', to: '/employer/billing', icon: CreditCardIcon },
  { label: 'Settings', to: '/employer/settings', icon: Settings02Icon },
]

/**
 * A React Router-aware version of the sidebar link. It keeps the real href
 * (middle-click still opens a tab) and hands plain clicks to the router.
 */
function SidebarRouteLink({
  to,
  isActive,
  tooltip,
  children,
}: {
  to: string
  isActive?: boolean
  tooltip: string
  children: React.ReactNode
}) {
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarMenuLink
      href={to}
      isActive={isActive}
      tooltip={tooltip}
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()
        setOpenMobile(false)
        navigate(to)
      }}
    >
      {children}
    </SidebarMenuLink>
  )
}

function EmployerNavItem({ item, collapsed, active }: { item: NavItem; collapsed: boolean; active: boolean }) {
  return (
    <SidebarMenuItem>
      <SidebarRouteLink to={item.to} isActive={active} tooltip={item.label}>
        <HugeiconsIcon icon={item.icon} strokeWidth={1.8} aria-hidden="true" className="size-4.5 shrink-0" />
        <span className="truncate">{item.label}</span>
        {!collapsed && item.badge !== undefined && (
          <span className="ms-auto rounded-full bg-[var(--neu-selected)] px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums text-[var(--neu-accent-ink)]">
            {item.badge}
          </span>
        )}
      </SidebarRouteLink>
    </SidebarMenuItem>
  )
}

/**
 * Employer rail: brand, the company it belongs to, workspace navigation, and
 * the route back to the public job board. Collapses to icons on desktop and
 * becomes a drawer on mobile (the shared Sidebar handles both).
 */
export function EmployerSidebar() {
  const navigate = useNavigate()
  const unreadMessages = useUnreadMessageCount()
  const { pathname } = useLocation()
  const { state, isMobile, setOpenMobile } = useSidebar()
  // The mobile sheet always shows the full rail, even when the desktop rail
  // was last collapsed to icons.
  const collapsed = !isMobile && state === 'collapsed'

  const isActive = (item: NavItem) =>
    item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`)

  const handleSignOut = async () => {
    setOpenMobile(false)
    await signOut()
    navigate('/')
  }

  return (
    <Sidebar
      collapsible="icon"
      className="md:sticky md:top-0 md:h-dvh"
      mobileTitle="Employer navigation"
      mobileDescription="Move between your hiring workspace and company settings."
    >
      <SidebarHeader className={cn('h-auto flex-col items-stretch gap-3 py-3', collapsed && 'items-center px-2')}>
        <Link
          to="/employer"
          aria-label="Hirely employer workspace"
          onClick={() => setOpenMobile(false)}
          className={cn(
            'flex items-center gap-2.5 rounded-[var(--neu-radius-control)] outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]',
            collapsed ? 'justify-center' : 'px-1 py-0.5',
          )}
        >
          <BrandLogo showWordmark={!collapsed} />
        </Link>

        {!collapsed && (
          <div className="flex items-center gap-2.5 px-1">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-[var(--neu-radius-control)] bg-[var(--neu-surface)] [background-image:var(--neu-fill-inset)] text-[10px] font-bold tracking-wide text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-inset-sm)]"
            >
              {EMPLOYER.company.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold leading-tight text-[var(--foreground)]">
                {EMPLOYER.company.shortName}
              </p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] leading-tight text-[var(--muted-foreground)]">
                Verified employer
                {EMPLOYER.company.companyStatus === 'ACTIVE' && (
                  <HugeiconsIcon
                    icon={CheckmarkBadge04Icon}
                    strokeWidth={1.8}
                    role="img"
                    aria-label="Verified company"
                    className="size-3 shrink-0 text-[var(--neu-accent-ink)]"
                  />
                )}
              </p>
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {OVERVIEW_NAV.map((item) => (
                <EmployerNavItem key={item.to} item={item} collapsed={collapsed} active={isActive(item)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {WORKSPACE_NAV.map((item) => (
                <EmployerNavItem key={item.to} item={item} collapsed={collapsed} active={isActive(item)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {TOOLS_NAV.map((item) => {
                const resolved =
                  item.to === '/employer/messages'
                    ? { ...item, badge: unreadMessages > 0 ? unreadMessages : undefined }
                    : item
                return (
                  <EmployerNavItem
                    key={item.to}
                    item={resolved}
                    collapsed={collapsed}
                    active={isActive(item)}
                  />
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Company</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {COMPANY_NAV.map((item) => (
                <EmployerNavItem key={item.to} item={item} collapsed={collapsed} active={isActive(item)} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className={cn('gap-2', collapsed && 'items-center px-2')}>
        <div className={cn('flex items-center gap-2.5', collapsed ? 'justify-center' : 'px-1.5')}>
          <Avatar size="sm">
            <AvatarFallback className="text-[11px] font-bold text-[var(--neu-accent-ink)]">
              {EMPLOYER.user.initials}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold leading-tight text-[var(--foreground)]">
                {EMPLOYER.user.firstName} {EMPLOYER.user.lastName}
              </p>
              <p className="mt-0.5 truncate text-[10.5px] leading-tight text-[var(--muted-foreground)]">
                {EMPLOYER.user.role}
              </p>
            </div>
          )}
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Log out"
              onClick={() => {
                void handleSignOut()
              }}
              className={cn(
                'text-[var(--muted-foreground)] transition-colors duration-[var(--neu-duration)]',
                'hover:text-[color:var(--destructive)] focus-visible:text-[color:var(--destructive)]',
              )}
            >
              <HugeiconsIcon icon={LogOutIcon} strokeWidth={1.8} aria-hidden="true" className="size-4.5 shrink-0" />
              <span className="truncate">Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
