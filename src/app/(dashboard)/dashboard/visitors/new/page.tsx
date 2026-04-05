'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { visitorSchema, type VisitorInput } from '@/lib/validations';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { generateQRPayload } from '@/lib/utils';

export default function NewVisitorPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<VisitorInput>({
    resolver: zodResolver(visitorSchema),
  });

  const onSubmit = async (data: VisitorInput) => {
    setError(null);
    if (!user?.estate_id) { setError('Estate not found.'); return; }

    // Get resident's apartment
    const { data: lease } = await supabase
      .from('leases')
      .select('apartment_id')
      .eq('resident_id', user.id)
      .eq('is_active', true)
      .single();

    if (!lease) { setError('No active lease found. You must be a resident to invite visitors.'); return; }

    // Generate unique QR code secret
    const secret = crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    const { data: visitor, error: insertError } = await supabase
      .from('visitors')
      .insert({
        ...data,
        estate_id: user.estate_id,
        host_resident_id: user.id,
        apartment_id: lease.apartment_id,
        qr_code: generateQRPayload(crypto.randomUUID(), secret),
      })
      .select('id')
      .single();

    if (insertError) { setError(insertError.message); return; }
    router.push(`/dashboard/visitors/${visitor.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up">
      <div className="mb-6">
        <Link href="/dashboard/visitors" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Visitors
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Invite a Visitor</h1>
        <p className="text-muted-foreground text-sm mt-1">A QR code pass will be generated for your visitor.</p>
      </div>

      <Card>
        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Visitor's full name"
              placeholder="John Doe"
              error={errors.visitor_name?.message}
              required
              {...register('visitor_name')}
            />
            <Input
              label="Visitor's phone"
              type="tel"
              placeholder="+234 800 000 0000"
              error={errors.visitor_phone?.message}
              {...register('visitor_phone')}
            />
          </div>

          <Input
            label="Vehicle plate number (optional)"
            placeholder="e.g., ABC 123 XY"
            error={errors.vehicle_plate?.message}
            {...register('vehicle_plate')}
          />

          <Input
            label="Purpose of visit (optional)"
            placeholder="e.g., Birthday celebration, Business meeting"
            {...register('purpose')}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expected arrival"
              type="datetime-local"
              error={errors.expected_at?.message}
              required
              {...register('expected_at')}
            />
            <Input
              label="Valid until"
              type="datetime-local"
              error={errors.valid_until?.message}
              required
              {...register('valid_until')}
            />
          </div>

          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-400">
            A unique QR code will be generated. Share it with your visitor so security can scan it at the gate.
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="submit" isLoading={isSubmitting} className="flex-1">
              {isSubmitting ? 'Generating Pass...' : 'Generate Visitor Pass'}
            </Button>
            <Link href="/dashboard/visitors">
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
