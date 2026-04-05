'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import {
  LayoutDashboard, Building2, Home, Users, Wrench, MessageSquare,
  QrCode, CreditCard, Shield, Settings, Bell, ChevronLeft,
  LogOut, BarChart3, TreePine
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { createClient } from '@/lib/supabase/client';
import type { UserRole } from '@/types';

interface NavSection {
  label: string;
  items: NavItem[];
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
  roles?: UserRole[];
}

const navSections: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Estate',
    items: [
      { label: 'Properties', href: '/dashboard/properties', icon: <Building2 className="w-4 h-4" />, roles: ['admin'] },
      { label: 'My Apartment', href: '/dashboard/apartment', icon: <Home className="w-4 h-4" />, roles: ['resident'] },
      { label: 'Residents', href: '/dashboard/residents', icon: <Users className="w-4 h-4" />, roles: ['admin', 'security'] },
    ],
  },
  {
    label: 'Services',
    items: [
      { label: 'Maintenance', href: '/dashboard/maintenance', icon: <Wrench className="w-4 h-4" /> },
      { label: 'Payments', href: '/dashboard/payments', icon: <CreditCard className="w-4 h-4" />, roles: ['admin', 'resident'] },
      { label: 'Visitors', href: '/dashboard/visitors', icon: <QrCode className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Community',
    items: [
      { label: 'Community', href: '/dashboard/community', icon: <TreePine className="w-4 h-4" /> },
      { label: 'Messages', href: '/dashboard/messages', icon: <MessageSquare className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Security',
    items: [
      { label: 'Security Alerts', href: '/dashboard/security', icon: <Shield className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Admin',
    items: [
      { label: 'Analytics', href: '/dashboard/analytics', icon: <BarChart3 className="w-4 h-4" />, roles: ['admin'] },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, estate } = useAuthStore();
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const filteredSections = navSections.map(section => ({
    ...section,
    items: section.items.filter(item => !item.roles || item.roles.includes(user?.role as UserRole)),
  })).filter(section => section.items.length > 0);

  return (
    <aside className={cn(
      'sidebar flex flex-col h-full transition-all duration-300 ease-in-out',
      sidebarCollapsed ? 'w-16' : 'w-64'
    )}>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 h-16 shrink-0 border-b border-sidebar-border" style={{ borderColor: 'var(--sidebar-border)' }}>
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.5Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 21V12H15V21" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-sm leading-none">EstateOS</p>
              <p className="text-white/50 text-[10px] mt-0.5 truncate">{estate?.name ?? 'Your Estate'}</p>
            </div>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center mx-auto">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.5Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 21V12H15V21" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className={cn(
            'shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all',
            sidebarCollapsed && 'absolute -right-3 top-5 w-6 h-6 rounded-full bg-sidebar-bg border border-sidebar-border text-white shadow-md'
          )}
          style={sidebarCollapsed ? { backgroundColor: 'var(--sidebar-bg)', borderColor: 'var(--sidebar-border)' } : {}}
        >
          <ChevronLeft className={cn('w-3.5 h-3.5 transition-transform', sidebarCollapsed && 'rotate-180')} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {filteredSections.map((section) => (
          <div key={section.label} className="mb-4">
            {!sidebarCollapsed && (
              <p className="text-white/40 text-[10px] font-semibold uppercase tracking-wider px-3 mb-1">
                {section.label}
              </p>
            )}
            {section.items.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'sidebar-item flex items-center gap-3 px-3 py-2 mb-0.5 text-sm font-medium',
                    isActive && 'active',
                    sidebarCollapsed && 'justify-center px-2'
                  )}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {!sidebarCollapsed && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {!sidebarCollapsed && item.badge && (
                    <span className="ml-auto bg-[#2563EB] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="shrink-0 border-t p-3" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div className={cn('flex items-center gap-3', sidebarCollapsed && 'justify-center flex-col gap-2')}>
          {user && (
            <Avatar
              firstName={user.first_name}
              lastName={user.last_name}
              src={user.avatar_url}
              size={sidebarCollapsed ? 'sm' : 'sm'}
              status="online"
            />
          )}
          {!sidebarCollapsed && user && (
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user.first_name} {user.last_name}</p>
              <p className="text-white/50 text-xs capitalize truncate">{user.role}</p>
            </div>
          )}
          <div className={cn('flex gap-1', sidebarCollapsed && 'flex-col')}>
            <Link
              href="/dashboard/settings"
              className="w-7 h-7 rounded-md flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleSignOut}
              className="w-7 h-7 rounded-md flex items-center justify-center text-white/60 hover:text-red-400 hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
