import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDate, getStatusColor, getPriorityColor } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Plus, Wrench, Filter } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function MaintenancePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');

  const isAdmin = profile.role === 'admin';
  const isTechnician = profile.role === 'technician';

  let query = supabase
    .from('maintenance_requests')
    .select('*, resident:profiles!maintenance_requests_resident_id_fkey(first_name, last_name), technician:profiles!maintenance_requests_technician_id_fkey(first_name, last_name), apartment:apartments(unit_number, block:blocks(name))')
    .order('created_at', { ascending: false });

  if (!isAdmin) {
    if (isTechnician) {
      query = query.eq('technician_id', user.id);
    } else {
      query = query.eq('resident_id', user.id);
    }
  } else {
    query = query.eq('estate_id', profile.estate_id);
  }

  const { data: requests } = await query;

  const statusCounts = {
    open: requests?.filter(r => r.status === 'open').length ?? 0,
    in_progress: requests?.filter(r => r.status === 'in_progress').length ?? 0,
    resolved: requests?.filter(r => r.status === 'resolved').length ?? 0,
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Maintenance</h1>
          <p className="text-muted-foreground text-sm mt-1">Track and manage maintenance requests</p>
        </div>
        {!isTechnician && (
          <Link href="/dashboard/maintenance/new">
            <Button leftIcon={<Plus className="w-4 h-4" />}>New Request</Button>
          </Link>
        )}
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Open', count: statusCounts.open, color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
          { label: 'In Progress', count: statusCounts.in_progress, color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400' },
          { label: 'Resolved', count: statusCounts.resolved, color: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
            <p className="text-2xl font-bold">{s.count}</p>
            <p className="text-sm font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Requests table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">All Requests</h2>
          <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <Filter className="w-3.5 h-3.5" />
            Filter
          </button>
        </div>

        {!requests || requests.length === 0 ? (
          <EmptyState
            icon={<Wrench className="w-6 h-6" />}
            title="No maintenance requests"
            description="Submit a maintenance request and we'll get it sorted."
            action={!isTechnician ? { label: 'New Request', onClick: () => {} } : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  {['Request', 'Unit', 'Category', 'Priority', 'Status', 'Assigned To', 'Date', ''].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map(req => (
                  <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-foreground line-clamp-1">{req.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {req.resident?.first_name} {req.resident?.last_name}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                      {req.apartment?.block?.name} {req.apartment?.unit_number}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground capitalize whitespace-nowrap">
                      {req.category}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`text-xs font-semibold capitalize ${getPriorityColor(req.priority)}`}>
                        {req.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`badge text-xs capitalize ${getStatusColor(req.status)}`}>
                        {req.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                      {req.technician ? `${req.technician.first_name} ${req.technician.last_name}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(req.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/maintenance/${req.id}`} className="text-xs text-[#2563EB] hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
