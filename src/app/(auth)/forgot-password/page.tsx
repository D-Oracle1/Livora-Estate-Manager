'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { forgotPasswordSchema, type LoginInput } from '@/lib/validations';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type ForgotInput = { email: string };

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotInput) => {
    await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
    });
    setSent(true);
  };

  return (
    <div className="animate-fade-in-up">
      {!sent ? (
        <>
          <div className="mb-8">
            <Link href="/login" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to sign in
            </Link>
            <h2 className="text-2xl font-bold text-foreground">Reset your password</h2>
            <p className="text-muted-foreground mt-1">Enter your email and we&apos;ll send you a reset link.</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              leftAddon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              required
              {...register('email')}
            />
            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              Send reset link
            </Button>
          </form>
        </>
      ) : (
        <div className="text-center py-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">Reset link sent!</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Check your inbox for a password reset link.
          </p>
          <Link href="/login" className="text-sm text-[#2563EB] hover:underline font-medium">
            Back to sign in
          </Link>
        </div>
      )}
    </div>
  );
}
