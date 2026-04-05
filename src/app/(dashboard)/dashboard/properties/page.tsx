import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatCurrency, getStatusColor } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Badge } from '@/components/ui/badge';
import { Plus, Building2, Home, Layers } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PropertiesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile || profile.role !== 'admin') redirect('/dashboard');

  const [{ data: blocks }, { data: apartments }] = await Promise.all([
    supabase.from('blocks').select('*').eq('estate_id', profile.estate_id).order('name'),
    supabase.from('apartments').select('*, block:blocks(name)').eq('estate_id', profile.estate_id).order('unit_number'),
  ]);

  const statusCounts = {
    occupied: apartments?.filter(a => a.status === 'occupied').length ?? 0,
    vacant: apartments?.filter(a => a.status === 'vacant').length ?? 0,
    maintenance: apartments?.filter(a => a.status === 'maintenance').length ?? 0,
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Properties</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage blocks and apartments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" leftIcon={<Layers className="w-3.5 h-3.5" />}>
            Add Block
          </Button>
          <Button size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />}>
            Add Unit
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Occupied', count: statusCounts.occupied, color: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' },
          { label: 'Vacant', count: statusCounts.vacant, color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
          { label: 'Maintenance', count: statusCounts.maintenance, color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
            <p className="text-2xl font-bold">{s.count}</p>
            <p className="text-sm font-medium mt-0.5">{s.label} Units</p>
          </div>
        ))}
      </div>

      {/* Blocks */}
      {blocks && blocks.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Blocks ({blocks.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {blocks.map(block => {
              const blockApts = apartments?.filter(a => a.block_id === block.id) ?? [];
              return (
                <div key={block.id} className="card p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-lg bg-[#0A1F44]/10 dark:bg-[#2563EB]/20 flex items-center justify-center">
                      <Layers className="w-3.5 h-3.5 text-[#0A1F44] dark:text-[#2563EB]" />
                    </div>
                    <span className="text-sm font-semibold text-foreground">Block {block.name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{blockApts.length} units</p>
                  <p className="text-xs text-muted-foreground">{block.floor_count} floor{block.floor_count > 1 ? 's' : ''}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Apartments table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">All Units ({apartments?.length ?? 0})</h2>
        </div>
        {!apartments || apartments.length === 0 ? (
          <EmptyState
            icon={<Home className="w-6 h-6" />}
            title="No apartments yet"
            description="Add apartments to start managing your estate."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  {['Unit', 'Block', 'Floor', 'Bedrooms', 'Rent', 'Service Charge', 'Status'].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {apartments.map(apt => (
                  <tr key={apt.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-foreground">{apt.unit_number}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{apt.block?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{apt.floor}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{apt.bedrooms} bed · {apt.bathrooms} bath</td>
                    <td className="px-4 py-3 text-sm font-medium text-foreground">
                      {apt.monthly_rent ? formatCurrency(apt.monthly_rent) : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {apt.service_charge > 0 ? formatCurrency(apt.service_charge) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs capitalize ${getStatusColor(apt.status)}`}>{apt.status}</span>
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
