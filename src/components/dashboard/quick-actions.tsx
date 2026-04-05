'use client';

import Link from 'next/link';
import { Wrench, QrCode, MessageSquare, CreditCard, Shield, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';

const actions = [
  {
    label: 'Report Issue',
    description: 'Submit maintenance request',
    href: '/dashboard/maintenance/new',
    icon: <Wrench className="w-5 h-5" />,
    color: 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
    roles: ['resident', 'admin'],
  },
  {
    label: 'Invite Visitor',
    description: 'Generate a visitor pass',
    href: '/dashboard/visitors/new',
    icon: <QrCode className="w-5 h-5" />,
    color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    roles: ['resident', 'admin'],
  },
  {
    label: 'Community Post',
    description: 'Share with your estate',
    href: '/dashboard/community/new',
    icon: <MessageSquare className="w-5 h-5" />,
    color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    roles: ['resident', 'admin', 'technician', 'security'],
  },
  {
    label: 'Make Payment',
    description: 'Pay rent or charges',
    href: '/dashboard/payments/new',
    icon: <CreditCard className="w-5 h-5" />,
    color: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    roles: ['resident', 'admin'],
  },
  {
    label: 'Report Alert',
    description: 'Flag a security concern',
    href: '/dashboard/security/new',
    icon: <Shield className="w-5 h-5" />,
    color: 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    roles: ['resident', 'admin', 'security'],
  },
];

export function QuickActions() {
  const { user } = useAuthStore();

  const filteredActions = actions.filter(a => !a.roles || a.roles.includes(user?.role ?? 'resident'));

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {filteredActions.map(action => (
        <Link
          key={action.href}
          href={action.href}
          className="flex flex-col gap-3 p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-all duration-150 group card-hover"
        >
          <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', action.color)}>
            {action.icon}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{action.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{action.description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
