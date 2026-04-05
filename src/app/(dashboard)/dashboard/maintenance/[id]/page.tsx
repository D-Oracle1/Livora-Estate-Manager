import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { formatDate, getStatusColor, getPriorityColor } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { ArrowLeft, Calendar, MapPin, User, Wrench, Clock } from 'lucide-react';
import { MaintenanceActions } from '@/components/maintenance/maintenance-actions';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function MaintenanceDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  const { data: request } = await supabase
    .from('maintenance_requests')
    .select('*, resident:profiles!maintenance_requests_resident_id_fkey(*), technician:profiles!maintenance_requests_technician_id_fkey(*), apartment:apartments(unit_number, block:blocks(name))')
    .eq('id', id)
    .single();

  if (!request) notFound();

  const { data: history } = await supabase
    .from('maintenance_history')
    .select('*, changed_by_profile:profiles!maintenance_history_changed_by_fkey(first_name, last_name)')
    .eq('request_id', id)
    .order('created_at', { ascending: false });

  // Load available technicians for assignment (admin only)
  const { data: technicians } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, technician_profiles(specializations, status, rating)')
    .eq('estate_id', profile?.estate_id ?? '')
    .eq('role', 'technician');

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up space-y-6">
      <div>
        <Link href="/dashboard/maintenance" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Maintenance
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">{request.title}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className={`badge text-xs capitalize ${getStatusColor(request.status)}`}>
                {request.status.replace('_', ' ')}
              </span>
              <span className={`text-xs font-semibold capitalize ${getPriorityColor(request.priority)}`}>
                {request.priority} priority
              </span>
              <span className="text-xs text-muted-foreground capitalize">{request.category}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Description</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{request.description}</p>
            </CardContent>
          </Card>

          {/* Admin / Technician actions */}
          <MaintenanceActions
            request={request}
            profile={profile}
            technicians={technicians ?? []}
          />

          {/* History */}
          {history && history.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Status History</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {history.map(h => (
                    <div key={h.id} className="flex gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                      <div>
                        <p className="text-sm text-foreground">
                          Changed to <span className={`font-semibold ${getStatusColor(h.new_status)}`}>{h.new_status.replace('_', ' ')}</span>
                          {h.old_status && <> from <span className="text-muted-foreground">{h.old_status.replace('_', ' ')}</span></>}
                        </p>
                        {h.note && <p className="text-xs text-muted-foreground mt-0.5">"{h.note}"</p>}
                        <p className="text-[10px] text-muted-foreground/70 mt-1">
                          by {h.changed_by_profile?.first_name} {h.changed_by_profile?.last_name} · {formatDate(h.created_at, 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Resident info */}
          <Card>
            <CardHeader><CardTitle>Reported By</CardTitle></CardHeader>
            <CardContent>
              {request.resident && (
                <div className="flex items-center gap-3">
                  <Avatar firstName={request.resident.first_name} lastName={request.resident.last_name} src={request.resident.avatar_url} size="md" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{request.resident.first_name} {request.resident.last_name}</p>
                    <p className="text-xs text-muted-foreground">{request.resident.email}</p>
                  </div>
                </div>
              )}
              {request.apartment && (
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{request.apartment.block?.name} · Unit {request.apartment.unit_number}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Assigned technician */}
          <Card>
            <CardHeader><CardTitle>Assigned Technician</CardTitle></CardHeader>
            <CardContent>
              {request.technician ? (
                <div className="flex items-center gap-3">
                  <Avatar firstName={request.technician.first_name} lastName={request.technician.last_name} src={request.technician.avatar_url} size="md" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{request.technician.first_name} {request.technician.last_name}</p>
                    <p className="text-xs text-muted-foreground">{request.technician.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not yet assigned</p>
              )}
            </CardContent>
          </Card>

          {/* Dates */}
          <Card>
            <CardHeader><CardTitle>Timeline</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Submitted</span>
                  <span className="text-foreground font-medium">{formatDate(request.created_at)}</span>
                </div>
                {request.scheduled_at && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Scheduled</span>
                    <span className="text-foreground font-medium">{formatDate(request.scheduled_at, 'MMM d, h:mm a')}</span>
                  </div>
                )}
                {request.completed_at && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Completed</span>
                    <span className="text-foreground font-medium">{formatDate(request.completed_at)}</span>
                  </div>
                )}
                {request.estimated_cost && (
                  <div className="flex justify-between border-t border-border pt-2.5 mt-2.5">
                    <span className="text-muted-foreground">Est. Cost</span>
                    <span className="text-foreground font-medium">₦{request.estimated_cost.toLocaleString()}</span>
                  </div>
                )}
                {request.actual_cost && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Actual Cost</span>
                    <span className="text-foreground font-medium">₦{request.actual_cost.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
