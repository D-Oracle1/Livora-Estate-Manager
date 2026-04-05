'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, ChevronDown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';

export function SecurityAlertActions({ alertId }: { alertId: string }) {
  const [loading, setLoading] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState('');
  const router = useRouter();
  const { user } = useAuthStore();
  const supabase = createClient();

  const resolve = async () => {
    setLoading(true);
    await supabase.from('security_alerts').update({
      is_resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: user?.id,
      resolution_note: note || null,
    }).eq('id', alertId);
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="shrink-0">
      {!showNote ? (
        <Button
          size="sm"
          variant="success"
          leftIcon={<CheckCircle className="w-3.5 h-3.5" />}
          onClick={() => setShowNote(true)}
        >
          Resolve
        </Button>
      ) : (
        <div className="flex flex-col gap-2 min-w-[180px]">
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Resolution note..."
            rows={2}
            className="form-input text-xs px-2 py-1.5 resize-none"
          />
          <div className="flex gap-1.5">
            <Button size="sm" variant="success" onClick={resolve} isLoading={loading} className="flex-1 text-xs">
              Confirm
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowNote(false)} className="text-xs">
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
