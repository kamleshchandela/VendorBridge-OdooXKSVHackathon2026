'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '@/app/actions/auth'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  LayoutDashboard, Users, FileText, MessageSquareText,
  CheckCircle2, Package, Receipt, BarChart3, Activity,
  Zap, Bell, ChevronLeft, ChevronRight, LogOut, Settings,
  Menu, X, User, Moon, Sparkles
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: number
}

const mainMenu: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Vendors', href: '/vendors', icon: Users },
  { label: "RFQ's", href: '/rfqs', icon: FileText },
  { label: 'Quotations', href: '/quotations', icon: MessageSquareText },
  { label: 'Approvals', href: '/approvals', icon: CheckCircle2 },
  { label: 'Purchase Orders', href: '/purchase-orders', icon: Package },
  { label: 'Invoices', href: '/invoices', icon: Receipt },
  { label: 'Reports', href: '/reports', icon: BarChart3 },
  { label: 'Activity', href: '/activity', icon: Activity },
]

const accountMenu: NavItem[] = [
  { label: 'My Profile', href: '/settings', icon: User },
]

// Map of paths to page titles for the header
const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/vendors': 'Vendors',
  '/rfqs': "RFQ's",
  '/quotations': 'Quotations',
  '/approvals': 'Approvals',
  '/purchase-orders': 'Purchase Orders',
  '/invoices': 'Invoices',
  '/reports': 'Reports',
  '/activity': 'Activity',
  '/settings': 'My Profile',
}

interface DashboardLayoutProps {
  children: React.ReactNode
  user: {
    first_name: string
    last_name: string
    email: string
    role: string
  }
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase()
  const roleLabel = user.role?.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())

  // Get current page title
  const currentTitle = Object.entries(PAGE_TITLES).find(([path]) =>
    pathname === path || pathname.startsWith(path + '/')
  )?.[1] ?? 'Dashboard'

  const renderNavItems = (items: NavItem[]) => {
    return items.map((item) => {
      const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          className={cn(
            'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group border-[2px]',
            isActive
              ? 'bg-[#FFF0F4] text-[#0F172A] border-[#0F172A] shadow-[2px_2px_0px_#0F172A]'
              : 'text-[#0F172A]/70 hover:text-[#0F172A] border-transparent hover:bg-[#FFF0F4]/60 hover:border-[#0F172A]/20',
            collapsed && 'justify-center px-0'
          )}
          id={`nav-${item.label.toLowerCase().replace(/['\s]/g, '-')}`}
        >
          <item.icon className={cn('w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105', isActive ? 'text-[#FF5C7A]' : 'text-[#0F172A]/60')} />
          {!collapsed && (
            <span className="truncate">{item.label}</span>
          )}
          {!collapsed && item.badge && item.badge > 0 && (
            <span className="ml-auto bg-[#FF5C7A] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#0F172A] shadow-[1px_1px_0px_#0F172A]">
              {item.badge}
            </span>
          )}
        </Link>
      )
    })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white text-[#0F172A] dark:text-white font-sans antialiased p-3 gap-3">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ═══ SIDEBAR ═══ */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-white border-[2.5px] border-[#0F172A] rounded-[22px] shadow-[4px_4px_0px_#0F172A] transition-all duration-300 h-full flex-shrink-0 overflow-hidden',
          collapsed ? 'w-[76px]' : 'w-[262px]',
          mobileOpen ? 'translate-x-0 m-3' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className={cn('flex items-center h-[72px] px-5 gap-3 flex-shrink-0 border-b-[2px] border-[#0F172A]/10', collapsed && 'justify-center px-2')}>
          <div className="w-10 h-10 rounded-xl bg-[#FF5C7A] border-[2px] border-[#0F172A] shadow-[2px_2px_0px_#0F172A] flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-[15px] font-black text-[#0F172A] tracking-tight whitespace-nowrap">VendorBridge</span>
              <span className="text-[8px] font-black text-[#0F172A]/40 tracking-[0.2em] uppercase mt-0.5">PROCUREMENT SYSTEM</span>
            </div>
          )}
          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden ml-auto p-1.5 rounded-lg border-[2px] border-[#0F172A] hover:bg-[#FFF0F4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav Items */}
        <ScrollArea className="flex-1 py-4">
          <nav className="px-3 space-y-4">
            <div className="space-y-1">
              {!collapsed && (
                <div className="px-4 text-[9px] font-black tracking-[0.2em] text-[#0F172A]/35 uppercase mb-2">
                  Main Menu
                </div>
              )}
              {renderNavItems(mainMenu)}
            </div>

            <div className="space-y-1 border-t-[2px] border-[#0F172A]/8 pt-4">
              {!collapsed && (
                <div className="px-4 text-[9px] font-black tracking-[0.2em] text-[#0F172A]/35 uppercase mb-2">
                  Account
                </div>
              )}
              {renderNavItems(accountMenu)}
            </div>
          </nav>
        </ScrollArea>

        {/* Sidebar Footer */}
        <div className="flex flex-col gap-2 p-3 border-t-[2px] border-[#0F172A]/10 mt-auto bg-white rounded-b-[22px]">
          {/* Collapse Toggle */}
          <div className="hidden lg:flex items-center justify-center mb-1">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg border-[2px] border-[#0F172A] hover:bg-[#FFF0F4]/60 text-[#0F172A] transition-colors shadow-[1.5px_1.5px_0px_#0F172A] active:translate-y-0.5 active:shadow-[0px_0px_0px_#0F172A]"
              id="toggle-sidebar"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* User Profile Card */}
          <div className={cn(
            'flex items-center gap-2.5 p-2.5 rounded-xl border-[2px] border-[#0F172A] bg-white shadow-[2px_2px_0px_#0F172A] relative overflow-hidden',
            collapsed ? 'justify-center px-1' : ''
          )}>
            <div className="w-8 h-8 rounded-full bg-[#FF5C7A] border-[2px] border-[#0F172A] flex items-center justify-center font-black text-xs text-white flex-shrink-0">
              {initials}
            </div>
            {!collapsed && (
              <div className="text-left min-w-0 flex-1">
                <p className="text-xs font-black leading-tight truncate text-[#0F172A]">{user.first_name} {user.last_name}</p>
                <p className="text-[9px] font-semibold text-[#0F172A]/50 truncate mt-0.5">{roleLabel}</p>
              </div>
            )}
            {!collapsed && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span className="w-2 h-2 rounded-full bg-emerald-500 border border-[#0F172A] animate-pulse" />
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ═══ MAIN AREA ═══ */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden gap-3">

        {/* ═══ TOP HEADER ═══ */}
        <header className="bg-white border-[2.5px] border-[#0F172A] rounded-[22px] shadow-[4px_4px_0px_#0F172A] flex items-center justify-between px-6 flex-shrink-0 h-[72px]">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border-[2px] border-[#0F172A] hover:bg-[#FFF0F4]/60"
              id="mobile-menu-toggle"
            >
              <Menu className="w-5 h-5 text-[#0F172A]" />
            </button>

            {/* Page title + LIVE badge */}
            <h1 className="text-xl font-black tracking-tight text-[#0F172A]">{currentTitle}</h1>
            <div className="bg-[#DFF7EE] border-[2px] border-[#0F172A] text-[#0F172A] font-black text-[9px] px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-[1px_1px_0px_#0F172A] tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 border border-[#0F172A] animate-pulse" />
              LIVE
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* User avatar + name + role */}
            <div className="hidden md:flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#FF5C7A] border-[2px] border-[#0F172A] shadow-[1.5px_1.5px_0px_#0F172A] flex items-center justify-center font-black text-xs text-white flex-shrink-0">
                {initials}
              </div>
              <div className="text-left pr-3 border-r-[2px] border-[#0F172A]/15">
                <p className="text-xs font-black leading-none text-[#0F172A]">{user.first_name} {user.last_name}</p>
                <p className="text-[9px] text-[#0F172A]/50 font-semibold mt-0.5">{roleLabel}</p>
              </div>
            </div>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="relative w-9 h-9 rounded-xl border-[2px] border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#FFF0F4]/60 shadow-[1.5px_1.5px_0px_#0F172A] active:translate-y-0.5 active:shadow-none flex items-center justify-center transition-all"
                  id="notifications-bell"
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute -top-1.5 -right-1.5 bg-[#FF5C7A] text-white text-[9px] font-black w-4 h-4 rounded-full border-[1.5px] border-[#0F172A] flex items-center justify-center shadow-[1px_1px_0px_#0F172A]">
                    3
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 bg-white border-[2px] border-[#0F172A] rounded-xl shadow-[3px_3px_0px_#0F172A] p-0">
                <div className="px-4 py-3 border-b border-[#0F172A]/10">
                  <p className="text-sm font-black text-[#0F172A]">Notifications</p>
                </div>
                <div className="p-4 flex flex-col items-center justify-center text-center gap-2">
                  <Bell className="w-8 h-8 text-[#0F172A]/20" />
                  <p className="text-sm text-[#0F172A]/60 font-semibold">No new notifications</p>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Dark Mode */}
            <button
              onClick={() => {
                document.documentElement.classList.toggle('dark')
              }}
              className="w-9 h-9 rounded-xl border-[2px] border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#FFF0F4]/60 shadow-[1.5px_1.5px_0px_#0F172A] active:translate-y-0.5 active:shadow-none flex items-center justify-center transition-all"
            >
              <Moon className="w-4 h-4" />
            </button>

            {/* Logout */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="w-9 h-9 rounded-xl border-[2px] border-[#0F172A] bg-white hover:bg-[#FFF0F4]/60 text-[#0F172A] shadow-[1.5px_1.5px_0px_#0F172A] active:translate-y-0.5 active:shadow-none flex items-center justify-center transition-all" id="user-menu">
                    <LogOut className="w-4 h-4" />
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-52 bg-white border-[2px] border-[#0F172A] rounded-xl shadow-[3px_3px_0px_#0F172A] p-1">
                <div className="px-3 py-2 border-b border-[#0F172A]/10 mb-1">
                  <p className="text-sm font-black text-[#0F172A]">{user.first_name} {user.last_name}</p>
                  <p className="text-xs text-[#0F172A]/50 truncate font-medium">{user.email}</p>
                </div>
                <DropdownMenuSeparator className="bg-[#0F172A]/10" />
                <DropdownMenuItem
                  render={
                    <Link href="/settings" className="cursor-pointer font-semibold flex items-center px-3 py-2 text-sm text-[#0F172A] hover:bg-[#FFF0F4]/60 rounded-lg">
                      <Settings className="w-4 h-4 mr-2 text-[#FF5C7A]" />
                      Settings
                    </Link>
                  }
                />
                <DropdownMenuSeparator className="bg-[#0F172A]/10" />
                <DropdownMenuItem
                  onClick={async () => await signOut()}
                  className="text-red-600 cursor-pointer font-semibold flex items-center px-3 py-2 text-sm hover:bg-red-50 rounded-lg"
                  id="logout-button"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* ═══ PAGE CONTENT ═══ */}
        <main className="flex-1 overflow-auto">
          <div className="p-1 pb-2">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
