import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDate, getStatusColor } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Plus, QrCode, Clock, CheckCircle, XCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function VisitorsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');

  const isSecurity = profile.role === 'security' || profile.role === 'admin';

  let query = supabase
    .from('visitors')
    .select('*, host:profiles!visitors_host_resident_id_fkey(first_name, last_name), apartment:apartments(unit_number, block:blocks(name))')
    .order('expected_at', { ascending: false })
    .limit(50);

  if (!isSecurity) {
    query = query.eq('host_resident_id', user.id);
  } else {
    query = query.eq('estate_id', profile.estate_id);
  }

  const { data: visitors } = await query;

  const statusCounts = {
    expected: visitors?.filter(v => v.status === 'expected').length ?? 0,
    checked_in: visitors?.filter(v => v.status === 'checked_in').length ?? 0,
    denied: visitors?.filter(v => v.status === 'denied').length ?? 0,
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Visitor Management</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isSecurity ? 'Monitor all estate visitors' : 'Manage your expected visitors'}
          </p>
        </div>
        {!isSecurity && (
          <Link href="/dashboard/visitors/new">
            <Button leftIcon={<Plus className="w-4 h-4" />}>Invite Visitor</Button>
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Expected', count: statusCounts.expected, icon: <Clock className="w-4 h-4" />, color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
          { label: 'Checked In', count: statusCounts.checked_in, icon: <CheckCircle className="w-4 h-4" />, color: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' },
          { label: 'Denied', count: statusCounts.denied, icon: <XCircle className="w-4 h-4" />, color: 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-4 flex items-center gap-3 ${s.color}`}>
            {s.icon}
            <div>
              <p className="text-2xl font-bold">{s.count}</p>
              <p className="text-xs font-medium">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Visitors table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            {isSecurity ? 'All Visitors' : 'My Visitors'}
          </h2>
        </div>

        {!visitors || visitors.length === 0 ? (
          <EmptyState
            icon={<QrCode className="w-6 h-6" />}
            title="No visitors yet"
            description="Invite a visitor and they'll receive a QR code to enter the estate."
            action={!isSecurity ? { label: 'Invite Visitor', onClick: () => {} } : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  {['Visitor', 'Host / Unit', 'Expected', 'Valid Until', 'Status', ''].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visitors.map(v => (
                  <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">{v.visitor_name}</p>
                        {v.visitor_phone && <p className="text-xs text-muted-foreground">{v.visitor_phone}</p>}
                        {v.purpose && <p className="text-xs text-muted-foreground italic">{v.purpose}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                      {isSecurity ? `${v.host?.first_name} ${v.host?.last_name}` : ''}
                      <br />
                      <span className="text-xs">{v.apartment?.block?.name} · Unit {v.apartment?.unit_number}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(v.expected_at, 'MMM d, h:mm a')}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(v.valid_until, 'MMM d, h:mm a')}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`badge text-xs capitalize ${getStatusColor(v.status)}`}>
                        {v.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/visitors/${v.id}`} className="text-xs text-[#2563EB] hover:underline">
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
