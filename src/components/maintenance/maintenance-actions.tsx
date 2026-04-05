'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createClient } from '@/lib/supabase/client';
import { maintenanceAssignSchema, maintenanceUpdateSchema, type MaintenanceRequestInput } from '@/lib/validations';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface Profile {
  id: string;
  role: string;
  estate_id?: string;
  first_name: string;
  last_name: string;
}

interface TechnicianOption {
  id: string;
  first_name: string;
  last_name: string;
  technician_profiles?: Array<{ status: string; rating: number }>;
}

interface MaintenanceActionsProps {
  request: {
    id: string;
    status: string;
    technician_id?: string;
    estate_id: string;
  };
  profile: Profile | null;
  technicians: TechnicianOption[];
}

export function MaintenanceActions({ request, profile, technicians }: MaintenanceActionsProps) {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const isAdmin = profile?.role === 'admin';
  const isTechnician = profile?.role === 'technician' && request.technician_id === profile.id;
  const isResident = profile?.role === 'resident';

  const { register: registerAssign, handleSubmit: handleAssign, formState: { isSubmitting: isAssigning } } = useForm({
    resolver: zodResolver(maintenanceAssignSchema),
  });

  const { register: registerUpdate, handleSubmit: handleUpdate, formState: { isSubmitting: isUpdating } } = useForm({
    resolver: zodResolver(maintenanceUpdateSchema),
  });

  const onAssign = async (data: Record<string, unknown>) => {
    setError(null);
    const { error: e } = await supabase
      .from('maintenance_requests')
      .update({ technician_id: data.technician_id, scheduled_at: data.scheduled_at || null, estimated_cost: data.estimated_cost || null, status: 'assigned' })
      .eq('id', request.id);

    if (e) { setError(e.message); return; }

    await supabase.from('maintenance_history').insert({
      request_id: request.id,
      changed_by: profile?.id,
      old_status: request.status,
      new_status: 'assigned',
      note: `Assigned to technician`,
    });

    router.refresh();
  };

  const onUpdateStatus = async (data: Record<string, unknown>) => {
    setError(null);
    const updates: Record<string, unknown> = { status: data.status };
    if (data.status === 'resolved' || data.status === 'closed') {
      updates.completed_at = new Date().toISOString();
    }
    if (data.actual_cost) updates.actual_cost = data.actual_cost;

    const { error: e } = await supabase
      .from('maintenance_requests')
      .update(updates)
      .eq('id', request.id);

    if (e) { setError(e.message); return; }

    await supabase.from('maintenance_history').insert({
      request_id: request.id,
      changed_by: profile?.id,
      old_status: request.status,
      new_status: data.status as string,
      note: (data.note as string) || null,
    });

    router.refresh();
  };

  const technicianOptions = technicians.map(t => ({
    value: t.id,
    label: `${t.first_name} ${t.last_name}${t.technician_profiles?.[0]?.status === 'available' ? ' ✓' : ''}`,
  }));

  const statusOptions = [
    { value: 'in_progress', label: 'Mark In Progress' },
    { value: 'resolved', label: 'Mark Resolved' },
    { value: 'closed', label: 'Close Request' },
  ];

  if (!isAdmin && !isTechnician) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isAdmin ? 'Admin Actions' : 'Update Request'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Assign technician (admin only) */}
        {isAdmin && request.status === 'open' && (
          <form onSubmit={handleAssign(onAssign)} className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Assign Technician</h3>
            <Select
              label="Select Technician"
              options={technicianOptions}
              placeholder="Choose a technician..."
              {...registerAssign('technician_id')}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Scheduled Date & Time"
                type="datetime-local"
                {...registerAssign('scheduled_at')}
              />
              <Input
                label="Estimated Cost (₦)"
                type="number"
                placeholder="0"
                {...registerAssign('estimated_cost')}
              />
            </div>
            <Button type="submit" isLoading={isAssigning} size="sm">
              Assign & Schedule
            </Button>
          </form>
        )}

        {/* Update status (admin or assigned technician) */}
        {(isAdmin || isTechnician) && request.status !== 'closed' && request.status !== 'open' && (
          <form onSubmit={handleUpdate(onUpdateStatus)} className="space-y-4 border-t border-border pt-4">
            <h3 className="text-sm font-medium text-foreground">Update Status</h3>
            <Select
              label="New Status"
              options={statusOptions}
              {...registerUpdate('status')}
            />
            <Textarea
              label="Note (optional)"
              placeholder="Add a note about this update..."
              rows={2}
              {...registerUpdate('note')}
            />
            {isTechnician && (
              <Input
                label="Actual Cost (₦)"
                type="number"
                placeholder="0"
                {...registerUpdate('actual_cost')}
              />
            )}
            <Button type="submit" isLoading={isUpdating} size="sm" variant="outline">
              Update Status
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
