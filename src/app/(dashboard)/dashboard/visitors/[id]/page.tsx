import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { formatDate, getStatusColor } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowLeft, Calendar, Phone, Car, User } from 'lucide-react';
import { VisitorQRCode } from '@/components/visitors/visitor-qr-code';
import { VisitorSecurityActions } from '@/components/visitors/visitor-security-actions';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function VisitorDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  const { data: visitor } = await supabase
    .from('visitors')
    .select('*, host:profiles!visitors_host_resident_id_fkey(first_name, last_name, email), apartment:apartments(unit_number, block:blocks(name))')
    .eq('id', id)
    .single();

  if (!visitor) notFound();

  const isSecurity = profile?.role === 'security' || profile?.role === 'admin';
  const isHost = visitor.host_resident_id === user.id;

  if (!isSecurity && !isHost) notFound();

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up space-y-6">
      <div>
        <Link href="/dashboard/visitors" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Visitors
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">{visitor.visitor_name}</h1>
            <span className={`badge text-xs mt-2 ${getStatusColor(visitor.status)}`}>{visitor.status.replace('_', ' ')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* QR Code */}
        <Card>
          <CardHeader><CardTitle>Visitor Pass (QR Code)</CardTitle></CardHeader>
          <CardContent>
            <VisitorQRCode qrCode={visitor.qr_code} visitorName={visitor.visitor_name} />
            <p className="text-xs text-muted-foreground text-center mt-3">
              Share this QR code with your visitor for gate entry
            </p>
          </CardContent>
        </Card>

        {/* Visitor details */}
        <Card>
          <CardHeader><CardTitle>Details</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              {visitor.visitor_phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{visitor.visitor_phone}</span>
                </div>
              )}
              {visitor.vehicle_plate && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Car className="w-3.5 h-3.5 shrink-0" />
                  <span>{visitor.vehicle_plate}</span>
                </div>
              )}
              {visitor.purpose && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span>{visitor.purpose}</span>
                </div>
              )}
              <hr className="border-border" />
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <div>
                  <p>Expected: <span className="text-foreground font-medium">{formatDate(visitor.expected_at, 'MMM d, yyyy h:mm a')}</span></p>
                  <p>Valid until: <span className="text-foreground font-medium">{formatDate(visitor.valid_until, 'MMM d, yyyy h:mm a')}</span></p>
                </div>
              </div>
              {visitor.checked_in_at && (
                <div className="text-green-600 dark:text-green-400 text-xs">
                  ✓ Checked in at {formatDate(visitor.checked_in_at, 'h:mm a')}
                </div>
              )}
              {visitor.checked_out_at && (
                <div className="text-muted-foreground text-xs">
                  ← Checked out at {formatDate(visitor.checked_out_at, 'h:mm a')}
                </div>
              )}
              <hr className="border-border" />
              <div>
                <p className="text-muted-foreground">Host: <span className="text-foreground font-medium">{visitor.host?.first_name} {visitor.host?.last_name}</span></p>
                <p className="text-muted-foreground">Unit: <span className="text-foreground font-medium">{visitor.apartment?.block?.name} · {visitor.apartment?.unit_number}</span></p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security actions */}
      {isSecurity && visitor.status === 'expected' && (
        <VisitorSecurityActions visitorId={visitor.id} visitorName={visitor.visitor_name} />
      )}
    </div>
  );
}
