'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '@/app/actions/auth'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  LayoutDashboard, FileText, MessageSquareText, Package, Receipt,
  Zap, Bell, LogOut, Menu, X, Building2, Moon, Settings, User
} from 'lucide-react'

interface VendorNavItem { label: string; href: string; icon: React.ElementType }

const vendorNavItems: VendorNavItem[] = [
  { label: 'Dashboard', href: '/vendor/dashboard', icon: LayoutDashboard },
  { label: 'My RFQs', href: '/vendor/rfqs', icon: FileText },
  { label: 'Quotations', href: '/vendor/quotations', icon: MessageSquareText },
  { label: 'Purchase Orders', href: '/vendor/purchase-orders', icon: Package },
  { label: 'Invoices', href: '/vendor/invoices', icon: Receipt },
]

interface Props {
  children: React.ReactNode
  user: { first_name: string; last_name: string; email: string; role: string }
  vendorId: string
  companyName: string
}

export function VendorPortalLayout({ children, user, companyName }: Props) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase()

  return (
    <div className="flex h-screen overflow-hidden bg-white p-4 lg:p-5 gap-4 lg:gap-5 text-[#0F172A] dark:text-white font-sans antialiased">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-white border-[3px] border-[#0F172A] rounded-[24px] shadow-[4px_4px_0px_#0F172A] transition-all duration-300 h-full flex-shrink-0 w-[280px]',
          mobileOpen ? 'translate-x-0 m-4' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center h-20 px-5 gap-3 flex-shrink-0 border-b-[2px] border-[#0F172A]/10 mx-2">
          <div className="w-10 h-10 rounded-xl bg-[#EAF2FF] border-[2px] border-[#0F172A] shadow-[2px_2px_0px_#0F172A] flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-[#2563EB]" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-black tracking-tight block truncate text-[#0F172A]">{companyName || 'Vendor Portal'}</span>
            <span className="text-[9px] font-black text-[#0F172A]/50 tracking-widest uppercase">VENDOR PORTAL</span>
          </div>
          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden ml-auto p-1.5 rounded-lg border-[2px] border-[#0F172A] hover:bg-[#FFF0F4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Items */}
        <ScrollArea className="flex-1 py-4">
          <nav className="px-3 space-y-1">
            <div className="px-4 text-[10px] font-extrabold tracking-widest text-[#0F172A]/40 uppercase mb-2">
              Main Menu
            </div>
            {vendorNavItems.map((item) => {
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
                      : 'text-[#0F172A]/70 hover:text-[#0F172A] border-transparent hover:bg-[#FFF0F4]/60 hover:border-[#0F172A]/30'
                  )}
                >
                  <item.icon className={cn('w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105', isActive ? 'text-[#FF5C7A]' : 'text-[#0F172A]/70')} />
                  <span className="truncate">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </ScrollArea>

        {/* User Profile Footer */}
        <div className="flex flex-col gap-2 p-3 border-t-[2px] border-[#0F172A]/10 mt-auto bg-white rounded-b-[24px]">
          <div className="flex items-center gap-3 p-2.5 rounded-2xl border-[2px] border-[#0F172A] bg-white shadow-[2px_2px_0px_#0F172A] relative overflow-hidden mx-1">
            <div className="w-9 h-9 rounded-full bg-[#FFF3D6] border-[2px] border-[#0F172A] flex items-center justify-center font-bold text-xs text-[#0F172A] flex-shrink-0">
              {initials}
            </div>
            <div className="text-left min-w-0 flex-1">
              <p className="text-xs font-bold leading-tight truncate text-[#0F172A]">{user.first_name} {user.last_name}</p>
              <p className="text-[10px] font-medium text-[#0F172A]/60 truncate mt-0.5">Vendor</p>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#0F172A] flex-shrink-0 animate-pulse" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Top Navigation */}
        <header className="h-20 bg-white border-[3px] border-[#0F172A] rounded-[24px] shadow-[4px_4px_0px_#0F172A] flex items-center justify-between px-6 mb-5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border-[2px] border-[#0F172A] hover:bg-[#FFF0F4]/60"
              id="mobile-menu-toggle"
            >
              <Menu className="w-5 h-5 text-[#0F172A]" />
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-black tracking-tight text-[#0F172A]">Vendor Portal</h1>
              <div className="bg-[#DFF7EE] border-[2px] border-[#0F172A] text-[#0F172A] font-extrabold text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-[1px_1px_0px_#0F172A]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 border border-[#0F172A] animate-pulse" />
                LIVE
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* User Info Quick View */}
            <div className="hidden md:flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#FFF3D6] border-[2px] border-[#0F172A] flex items-center justify-center font-bold text-xs text-[#0F172A]">
                {initials}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold leading-none text-[#0F172A]">{user.first_name} {user.last_name}</p>
                <p className="text-[10px] text-[#0F172A]/60 font-semibold mt-0.5">Vendor Representative</p>
              </div>
            </div>

            <div className="w-[2px] h-6 bg-[#0F172A]/20 mx-1 hidden md:block" />

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative w-10 h-10 rounded-xl border-[2px] border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#FFF0F4]/60 shadow-[2px_2px_0px_#0F172A]"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#E8547A] rounded-full border-[2px] border-[#0F172A]" />
                </Button>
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

            {/* Dark Mode Theme Indicator Mock */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                document.documentElement.classList.toggle('dark')
              }}
              className="w-10 h-10 rounded-xl border-[2px] border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#FFF0F4]/60 shadow-[2px_2px_0px_#0F172A]"
            >
              <Moon className="w-5 h-5" />
            </Button>

            {/* User Menu Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="flex items-center justify-center w-10 h-10 rounded-xl border-[2px] border-[#0F172A] bg-white hover:bg-[#FFF0F4]/60 text-[#0F172A] shadow-[2px_2px_0px_#0F172A]" id="user-menu">
                    <LogOut className="w-5 h-5" />
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-56 bg-white border-[2px] border-[#0F172A] rounded-xl shadow-[3px_3px_0px_#0F172A]">
                <div className="px-3 py-2 border-b border-[#0F172A]/10">
                  <p className="text-sm font-bold text-[#0F172A]">{user.first_name} {user.last_name}</p>
                  <p className="text-xs text-[#0F172A]/60 truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator className="bg-[#0F172A]/10" />
                <DropdownMenuItem
                  onClick={async () => await signOut()}
                  className="text-destructive cursor-pointer font-semibold flex items-center px-3 py-2 text-sm hover:bg-red-50"
                  id="logout-button"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto pr-1">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
