'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface Props {
  visitorId: string;
  visitorName: string;
}

export function VisitorSecurityActions({ visitorId, visitorName }: Props) {
  const [denialReason, setDenialReason] = useState('');
  const [showDenyForm, setShowDenyForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuthStore();
  const supabase = createClient();

  const checkIn = async () => {
    setLoading(true);
    await supabase.from('visitors').update({
      status: 'checked_in',
      checked_in_at: new Date().toISOString(),
      checked_in_by: user?.id,
    }).eq('id', visitorId);

    await supabase.from('visitor_logs').insert({
      visitor_id: visitorId,
      estate_id: user?.estate_id,
      action: 'checked_in',
      performed_by: user?.id,
    });

    setLoading(false);
    router.refresh();
  };

  const denyEntry = async () => {
    setLoading(true);
    await supabase.from('visitors').update({
      status: 'denied',
      denied_reason: denialReason || 'No reason provided',
    }).eq('id', visitorId);

    await supabase.from('visitor_logs').insert({
      visitor_id: visitorId,
      estate_id: user?.estate_id,
      action: 'denied',
      performed_by: user?.id,
      notes: denialReason,
    });

    setLoading(false);
    router.refresh();
  };

  return (
    <Card>
      <CardHeader><CardTitle>Security Actions</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Verify the visitor&apos;s identity and QR code, then check them in or deny entry.
        </p>

        {!showDenyForm ? (
          <div className="flex gap-3">
            <Button
              onClick={checkIn}
              isLoading={loading}
              variant="success"
              leftIcon={<CheckCircle className="w-4 h-4" />}
              className="flex-1"
            >
              Check In {visitorName}
            </Button>
            <Button
              onClick={() => setShowDenyForm(true)}
              variant="destructive"
              leftIcon={<XCircle className="w-4 h-4" />}
            >
              Deny Entry
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              value={denialReason}
              onChange={e => setDenialReason(e.target.value)}
              placeholder="Reason for denial (optional)..."
              rows={3}
              className="form-input w-full px-3 py-2 text-sm resize-none"
            />
            <div className="flex gap-2">
              <Button onClick={denyEntry} isLoading={loading} variant="destructive" size="sm">
                Confirm Denial
              </Button>
              <Button onClick={() => setShowDenyForm(false)} variant="outline" size="sm">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
