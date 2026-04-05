import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Plus, CreditCard, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PaymentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');

  const isAdmin = profile.role === 'admin';

  // Load payments
  let query = supabase
    .from('payments')
    .select('*, resident:profiles(first_name, last_name), apartment:apartments(unit_number, block:blocks(name))')
    .order('due_date', { ascending: false });

  if (!isAdmin) {
    query = query.eq('resident_id', user.id);
  } else {
    query = query.eq('estate_id', profile.estate_id);
  }

  const { data: payments } = await query.limit(50);

  // Summary stats
  const totalPaid = payments?.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0) ?? 0;
  const totalPending = payments?.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0) ?? 0;
  const totalOverdue = payments?.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.amount, 0) ?? 0;
  const overdueCount = payments?.filter(p => p.status === 'overdue').length ?? 0;

  // Get active lease for residents
  let currentLease = null;
  if (!isAdmin) {
    const { data: lease } = await supabase
      .from('leases')
      .select('*, apartment:apartments(unit_number, block:blocks(name))')
      .eq('resident_id', user.id)
      .eq('is_active', true)
      .single();
    currentLease = lease;
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Payments</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAdmin ? 'Manage all estate payments' : 'Track your rent and charges'}
          </p>
        </div>
        {isAdmin && (
          <Link href="/dashboard/payments/new">
            <Button leftIcon={<Plus className="w-4 h-4" />}>Record Payment</Button>
          </Link>
        )}
      </div>

      {/* Resident rent card */}
      {!isAdmin && currentLease && (
        <div className="gradient-primary rounded-2xl p-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/70 text-sm">Monthly Rent</p>
              <p className="text-3xl font-bold mt-1">{formatCurrency(currentLease.monthly_rent)}</p>
              <p className="text-white/70 text-sm mt-1">
                Unit {currentLease.apartment?.unit_number} · {currentLease.apartment?.block?.name}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-4 text-sm">
            <div>
              <p className="text-white/70">Lease started</p>
              <p className="font-semibold">{formatDate(currentLease.start_date)}</p>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div>
              <p className="text-white/70">Lease ends</p>
              <p className="font-semibold">{formatDate(currentLease.end_date)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <p className="text-xs text-muted-foreground font-medium">Total Paid</p>
          </div>
          <p className="text-xl font-bold text-foreground">{formatCurrency(totalPaid)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-yellow-500" />
            <p className="text-xs text-muted-foreground font-medium">Pending</p>
          </div>
          <p className="text-xl font-bold text-foreground">{formatCurrency(totalPending)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <p className="text-xs text-muted-foreground font-medium">Overdue</p>
          </div>
          <p className="text-xl font-bold text-red-600 dark:text-red-400">{formatCurrency(totalOverdue)}</p>
          {overdueCount > 0 && <p className="text-xs text-red-500 mt-0.5">{overdueCount} overdue</p>}
        </div>
      </div>

      {/* Payments table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Payment History</h2>
        </div>

        {!payments || payments.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="w-6 h-6" />}
            title="No payments yet"
            description="Your payment history will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  {['Type', isAdmin ? 'Resident' : '', 'Unit', 'Amount', 'Due Date', 'Status', 'Paid At', ''].filter(Boolean).map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map(payment => (
                  <tr key={payment.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 text-sm text-foreground capitalize whitespace-nowrap">
                      {payment.payment_type.replace('_', ' ')}
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                        {payment.resident?.first_name} {payment.resident?.last_name}
                      </td>
                    )}
                    <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                      {payment.apartment?.block?.name} · {payment.apartment?.unit_number}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-foreground whitespace-nowrap">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(payment.due_date)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`badge text-xs capitalize ${getStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {payment.paid_at ? formatDate(payment.paid_at) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {isAdmin && payment.status === 'pending' && (
                        <Link href={`/dashboard/payments/${payment.id}/mark-paid`} className="text-xs text-[#2563EB] hover:underline whitespace-nowrap">
                          Mark Paid
                        </Link>
                      )}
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
