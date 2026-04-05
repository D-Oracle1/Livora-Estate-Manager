import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { formatCurrency, formatDate } from '@/lib/utils';
import { StatCard } from '@/components/dashboard/stat-card';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Building2, Users, Wrench, CreditCard, TrendingUp, CheckCircle, Clock, AlertTriangle
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Load profile and estate
  const { data: profile } = await supabase
    .from('profiles')
    .select('*, estate:estates(*)')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/login');

  const estateId = profile.estate_id;

  // Parallel data fetching for dashboard widgets
  const [
    { count: totalResidents },
    { count: totalApartments },
    { count: openMaintenance },
    { count: pendingPayments },
    { data: recentPayments },
    { data: recentMaintenance },
    { data: announcements },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('estate_id', estateId).eq('role', 'resident'),
    supabase.from('apartments').select('*', { count: 'exact', head: true }).eq('estate_id', estateId),
    supabase.from('maintenance_requests').select('*', { count: 'exact', head: true }).eq('estate_id', estateId).in('status', ['open', 'assigned', 'in_progress']),
    supabase.from('payments').select('*', { count: 'exact', head: true }).eq('estate_id', estateId).eq('status', 'pending'),
    supabase.from('payments').select('*, resident:profiles(first_name, last_name), apartment:apartments(unit_number)').eq('estate_id', estateId).order('created_at', { ascending: false }).limit(5),
    supabase.from('maintenance_requests').select('*, resident:profiles(first_name, last_name)').eq('estate_id', estateId).order('created_at', { ascending: false }).limit(5),
    supabase.from('announcements').select('*').eq('estate_id', estateId).order('created_at', { ascending: false }).limit(3),
  ]);

  // Build activity feed
  const activities = [
    ...(recentPayments ?? []).map(p => ({
      id: `pay-${p.id}`,
      type: 'payment' as const,
      title: `Payment ${p.status} — ${p.apartment?.unit_number ?? 'N/A'}`,
      description: formatCurrency(p.amount),
      time: p.created_at,
    })),
    ...(recentMaintenance ?? []).map(m => ({
      id: `maint-${m.id}`,
      type: 'maintenance' as const,
      title: m.title,
      description: `Status: ${m.status}`,
      time: m.created_at,
    })),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 8);

  const isAdmin = profile.role === 'admin';

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Good {getGreeting()}, {profile.first_name} 👋
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {profile.estate?.name ?? 'Your Estate'} · {formatDate(new Date().toISOString(), 'EEEE, MMMM d yyyy')}
        </p>
      </div>

      {/* Stats grid */}
      {isAdmin && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Residents"
            value={totalResidents ?? 0}
            change={12}
            changeLabel="this month"
            icon={<Users className="w-4 h-4" />}
            iconBg="bg-blue-100 dark:bg-blue-900/30"
            iconColor="text-blue-600 dark:text-blue-400"
          />
          <StatCard
            title="Total Units"
            value={totalApartments ?? 0}
            icon={<Building2 className="w-4 h-4" />}
            iconBg="bg-purple-100 dark:bg-purple-900/30"
            iconColor="text-purple-600 dark:text-purple-400"
          />
          <StatCard
            title="Open Requests"
            value={openMaintenance ?? 0}
            icon={<Wrench className="w-4 h-4" />}
            iconBg="bg-orange-100 dark:bg-orange-900/30"
            iconColor="text-orange-600 dark:text-orange-400"
          />
          <StatCard
            title="Pending Payments"
            value={pendingPayments ?? 0}
            icon={<CreditCard className="w-4 h-4" />}
            iconBg="bg-red-100 dark:bg-red-900/30"
            iconColor="text-red-600 dark:text-red-400"
          />
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="xl:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <QuickActions />
            </CardContent>
          </Card>

          {/* Recent Maintenance (Admin view) */}
          {isAdmin && recentMaintenance && recentMaintenance.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Maintenance Requests</CardTitle>
                <a href="/dashboard/maintenance" className="text-xs text-[#2563EB] hover:underline font-medium">View all</a>
              </CardHeader>
              <CardContent>
                <div className="space-y-0">
                  {recentMaintenance.map((req, i) => (
                    <div key={req.id} className={`flex items-center gap-3 py-3 ${i !== recentMaintenance.length - 1 ? 'border-b border-border' : ''}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${req.status === 'resolved' ? 'bg-green-100 dark:bg-green-900/30' : req.status === 'in_progress' ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
                        {req.status === 'resolved'
                          ? <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                          : req.status === 'in_progress'
                            ? <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                            : <AlertTriangle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{req.title}</p>
                        <p className="text-xs text-muted-foreground">{req.resident?.first_name} {req.resident?.last_name}</p>
                      </div>
                      <Badge variant={req.status === 'resolved' ? 'success' : req.status === 'in_progress' ? 'warning' : 'secondary'}>
                        {req.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Announcements */}
          <Card>
            <CardHeader>
              <CardTitle>Announcements</CardTitle>
              <a href="/dashboard/community" className="text-xs text-[#2563EB] hover:underline">View all</a>
            </CardHeader>
            <CardContent>
              {(announcements ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No announcements</p>
              ) : (
                <div className="space-y-3">
                  {(announcements ?? []).map(ann => (
                    <div key={ann.id} className="flex gap-3">
                      <div className="w-1 h-full bg-[#2563EB] rounded-full shrink-0 self-stretch" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{ann.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{ann.content}</p>
                        <p className="text-[10px] text-muted-foreground/70 mt-1">{formatDate(ann.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Activity Feed */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityFeed items={activities} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
