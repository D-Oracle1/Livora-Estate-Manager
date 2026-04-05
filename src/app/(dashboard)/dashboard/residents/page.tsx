import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { formatDate, getRoleBadgeColor, getRoleLabel } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { Users, Search } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ResidentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile || (profile.role !== 'admin' && profile.role !== 'security')) redirect('/dashboard');

  const { data: residents } = await supabase
    .from('profiles')
    .select('*, estate:estates(name)')
    .eq('estate_id', profile.estate_id)
    .order('created_at', { ascending: false });

  // Get their apartments
  const { data: leases } = await supabase
    .from('leases')
    .select('resident_id, apartment:apartments(unit_number, block:blocks(name))')
    .eq('estate_id', profile.estate_id)
    .eq('is_active', true);

  const leaseMap = new Map(leases?.map(l => [l.resident_id, l.apartment]) ?? []);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Residents</h1>
          <p className="text-muted-foreground text-sm mt-1">{residents?.length ?? 0} registered users</p>
        </div>
      </div>

      {/* Residents grid */}
      {!residents || residents.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No residents yet"
          description="Residents will appear here once they sign up."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  {['Resident', 'Role', 'Unit', 'Phone', 'Status', 'Joined'].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {residents.map(r => {
                  const apartment = leaseMap.get(r.id) as { unit_number: string; block?: { name: string } } | undefined;
                  return (
                    <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar firstName={r.first_name} lastName={r.last_name} src={r.avatar_url} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-foreground">{r.first_name} {r.last_name}</p>
                            <p className="text-xs text-muted-foreground">{r.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${getRoleBadgeColor(r.role)}`}>{getRoleLabel(r.role)}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {apartment ? `${apartment.block?.name ?? ''} · ${apartment.unit_number}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{r.phone ?? '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${r.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                          {r.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(r.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
