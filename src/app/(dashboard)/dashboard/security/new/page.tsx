'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { alertSchema, type AlertInput } from '@/lib/validations';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function NewAlertPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(alertSchema),
    defaultValues: { level: 'info' as const },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onSubmit = async (data: any) => {
    setError(null);
    if (!user?.estate_id) { setError('Estate not found.'); return; }

    const { error: e } = await supabase.from('security_alerts').insert({
      ...data,
      estate_id: user.estate_id,
      reported_by: user.id,
    });

    if (e) { setError(e.message); return; }
    router.push('/dashboard/security');
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up">
      <div className="mb-6">
        <Link href="/dashboard/security" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Security
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Report Security Alert</h1>
        <p className="text-muted-foreground text-sm mt-1">Report a security concern in your estate.</p>
      </div>

      <Card>
        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Alert title"
            placeholder="e.g., Suspicious person at gate"
            error={errors.title?.message}
            required
            {...register('title')}
          />

          <Select
            label="Severity level"
            options={[
              { value: 'info', label: 'Info — FYI, not urgent' },
              { value: 'warning', label: 'Warning — Needs attention' },
              { value: 'critical', label: 'Critical — Emergency!' },
            ]}
            error={errors.level?.message}
            required
            {...register('level')}
          />

          <Input
            label="Location (optional)"
            placeholder="e.g., Main gate, Block B entrance"
            {...register('location')}
          />

          <Textarea
            label="Description"
            placeholder="Describe the situation in detail..."
            rows={5}
            error={errors.description?.message}
            required
            {...register('description')}
          />

          <div className="flex gap-3 pt-1">
            <Button type="submit" isLoading={isSubmitting} className="flex-1">
              {isSubmitting ? 'Reporting...' : 'Report Alert'}
            </Button>
            <Link href="/dashboard/security">
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
