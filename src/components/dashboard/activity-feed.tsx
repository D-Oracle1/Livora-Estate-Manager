'use client';

import { timeAgo, cn } from '@/lib/utils';
import { Wrench, CreditCard, QrCode, MessageSquare, Shield, Bell } from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'maintenance' | 'payment' | 'visitor' | 'community' | 'security' | 'general';
  title: string;
  description?: string;
  time: string;
}

interface ActivityFeedProps {
  items: ActivityItem[];
}

const typeConfig = {
  maintenance: { icon: <Wrench className="w-3.5 h-3.5" />, bg: 'bg-orange-100 dark:bg-orange-900/30', color: 'text-orange-600 dark:text-orange-400' },
  payment: { icon: <CreditCard className="w-3.5 h-3.5" />, bg: 'bg-green-100 dark:bg-green-900/30', color: 'text-green-600 dark:text-green-400' },
  visitor: { icon: <QrCode className="w-3.5 h-3.5" />, bg: 'bg-blue-100 dark:bg-blue-900/30', color: 'text-blue-600 dark:text-blue-400' },
  community: { icon: <MessageSquare className="w-3.5 h-3.5" />, bg: 'bg-purple-100 dark:bg-purple-900/30', color: 'text-purple-600 dark:text-purple-400' },
  security: { icon: <Shield className="w-3.5 h-3.5" />, bg: 'bg-red-100 dark:bg-red-900/30', color: 'text-red-600 dark:text-red-400' },
  general: { icon: <Bell className="w-3.5 h-3.5" />, bg: 'bg-muted', color: 'text-muted-foreground' },
};

export function ActivityFeed({ items }: ActivityFeedProps) {
  if (items.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        No recent activity
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {items.map((item, index) => {
        const config = typeConfig[item.type];
        return (
          <div key={item.id} className={cn('flex gap-3 py-3', index !== items.length - 1 && 'border-b border-border')}>
            <div className={cn('w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5', config.bg)}>
              <span className={config.color}>{config.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground leading-snug">{item.title}</p>
              {item.description && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{item.description}</p>
              )}
              <p className="text-[10px] text-muted-foreground/70 mt-1">{timeAgo(item.time)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
