import * as React from 'react'
import { Outlet } from 'react-router-dom'

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { EmployerSidebar } from './employer-sidebar'
import { EmployerTopbar } from './employer-topbar'

/**
 * Employer workspace shell.
 *
 * The Clay palette is applied to <html> only while this layout is mounted so
 * every portal (mobile sidebar, dialogs, popovers) inherits the employer
 * tokens, and the candidate pages return to Graphite on the next route. A
 * layout effect keeps the swap out of the first painted frame.
 */
export function EmployerLayout() {
  React.useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add('employer-theme')
    return () => root.classList.remove('employer-theme')
  }, [])

  return (
    <SidebarProvider className="min-h-dvh">
      <EmployerSidebar />
      <SidebarInset className="min-h-dvh">
        <EmployerTopbar />
        <div className="flex-1">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
