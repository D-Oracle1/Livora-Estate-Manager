'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Upload, X } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { maintenanceRequestSchema, type MaintenanceRequestInput } from '@/lib/validations';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const categoryOptions = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'hvac', label: 'HVAC / Air Conditioning' },
  { value: 'carpentry', label: 'Carpentry' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'security', label: 'Security' },
  { value: 'internet', label: 'Internet / Network' },
  { value: 'other', label: 'Other' },
];

const priorityOptions = [
  { value: 'low', label: 'Low — Can wait a few days' },
  { value: 'medium', label: 'Medium — Needs attention soon' },
  { value: 'high', label: 'High — Urgent issue' },
  { value: 'urgent', label: 'Urgent — Emergency!' },
];

export default function NewMaintenancePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(maintenanceRequestSchema),
    defaultValues: { priority: 'medium' as const, category: 'other' as const },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onSubmit = async (data: any) => {
    setError(null);
    if (!user?.estate_id) { setError('Estate not found. Please contact your administrator.'); return; }

    // Get resident's apartment
    const { data: lease } = await supabase
      .from('leases')
      .select('apartment_id')
      .eq('resident_id', user.id)
      .eq('is_active', true)
      .single();

    if (!lease) { setError('No active lease found. You must be a resident to submit maintenance requests.'); return; }

    const { error: insertError } = await supabase.from('maintenance_requests').insert({
      ...data,
      estate_id: user.estate_id,
      resident_id: user.id,
      apartment_id: lease.apartment_id,
    });

    if (insertError) { setError(insertError.message); return; }

    router.push('/dashboard/maintenance');
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up">
      <div className="mb-6">
        <Link href="/dashboard/maintenance" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Maintenance
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Submit Maintenance Request</h1>
        <p className="text-muted-foreground text-sm mt-1">Describe the issue and we&apos;ll assign a technician.</p>
      </div>

      <Card>
        {error && (
          <div className="mb-6 p-3.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Issue title"
            placeholder="e.g., Kitchen sink is leaking"
            error={errors.title?.message}
            required
            {...register('title')}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              options={categoryOptions}
              error={errors.category?.message}
              required
              {...register('category')}
            />
            <Select
              label="Priority"
              options={priorityOptions}
              error={errors.priority?.message}
              required
              {...register('priority')}
            />
          </div>

          <Textarea
            label="Detailed description"
            placeholder="Describe the issue in detail — when it started, how severe it is, any safety risks, etc."
            rows={5}
            error={errors.description?.message}
            required
            {...register('description')}
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={isSubmitting} className="flex-1">
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </Button>
            <Link href="/dashboard/maintenance">
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
