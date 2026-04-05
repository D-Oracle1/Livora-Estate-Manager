import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDate, getStatusColor } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Plus, Shield, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { SecurityAlertActions } from '@/components/security/security-alert-actions';

export const dynamic = 'force-dynamic';

export default async function SecurityPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');

  const { data: alerts } = await supabase
    .from('security_alerts')
    .select('*, reporter:profiles!security_alerts_reported_by_fkey(first_name, last_name, avatar_url)')
    .eq('estate_id', profile.estate_id)
    .order('created_at', { ascending: false });

  const unresolvedCritical = alerts?.filter(a => !a.is_resolved && a.level === 'critical').length ?? 0;
  const unresolvedWarning = alerts?.filter(a => !a.is_resolved && a.level === 'warning').length ?? 0;

  const levelIcon = {
    critical: <AlertCircle className="w-4 h-4 text-red-600" />,
    warning: <AlertTriangle className="w-4 h-4 text-yellow-600" />,
    info: <Info className="w-4 h-4 text-blue-600" />,
  };

  const levelBg = {
    critical: 'border-l-4 border-red-500',
    warning: 'border-l-4 border-yellow-500',
    info: 'border-l-4 border-blue-500',
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Security</h1>
          <p className="text-muted-foreground text-sm mt-1">Monitor and manage security alerts</p>
        </div>
        <Link href="/dashboard/security/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>Report Alert</Button>
        </Link>
      </div>

      {/* Alert banners for active critical alerts */}
      {unresolvedCritical > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <p className="text-sm font-semibold text-red-700 dark:text-red-400">
            {unresolvedCritical} critical alert{unresolvedCritical > 1 ? 's' : ''} require immediate attention
          </p>
        </div>
      )}

      {/* Alerts list */}
      <div className="space-y-3">
        {!alerts || alerts.length === 0 ? (
          <EmptyState
            icon={<Shield className="w-6 h-6" />}
            title="No security alerts"
            description="All is well. Security alerts will appear here when reported."
          />
        ) : (
          alerts.map(alert => (
            <div key={alert.id} className={`card p-5 ${levelBg[alert.level as keyof typeof levelBg]} ${alert.is_resolved ? 'opacity-70' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  alert.level === 'critical' ? 'bg-red-100 dark:bg-red-900/30' :
                  alert.level === 'warning' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                  'bg-blue-100 dark:bg-blue-900/30'
                }`}>
                  {levelIcon[alert.level as keyof typeof levelIcon]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-foreground">{alert.title}</h3>
                    <span className={`badge text-xs capitalize ${getStatusColor(alert.level)}`}>{alert.level}</span>
                    {alert.is_resolved && (
                      <span className="badge text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Resolved</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{alert.description}</p>
                  {alert.location && (
                    <p className="text-xs text-muted-foreground mt-1">📍 {alert.location}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2">
                    {alert.reporter && (
                      <div className="flex items-center gap-1.5">
                        <Avatar firstName={alert.reporter.first_name} lastName={alert.reporter.last_name} src={alert.reporter.avatar_url} size="xs" />
                        <span className="text-xs text-muted-foreground">{alert.reporter.first_name} {alert.reporter.last_name}</span>
                      </div>
                    )}
                    <span className="text-xs text-muted-foreground/70">{formatDate(alert.created_at, 'MMM d, h:mm a')}</span>
                  </div>
                </div>
                {(profile?.role === 'security' || profile?.role === 'admin') && !alert.is_resolved && (
                  <SecurityAlertActions alertId={alert.id} />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
