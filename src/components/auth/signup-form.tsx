'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { signupSchema, type SignupInput } from '@/lib/validations';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupInput) => {
    setAuthError(null);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          first_name: data.first_name,
          last_name: data.last_name,
          phone: data.phone,
          role: 'resident',
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    });

    if (error) {
      setAuthError(error.message);
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="text-center py-4 animate-fade-in-up">
        <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Check your email</h3>
        <p className="text-sm text-muted-foreground mb-4">
          We sent a verification link to your email address. Click the link to activate your account.
        </p>
        <Link href="/login" className="text-sm text-[#2563EB] hover:underline font-medium">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {authError && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{authError}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First name"
          placeholder="John"
          autoComplete="given-name"
          leftAddon={<User className="w-4 h-4" />}
          error={errors.first_name?.message}
          required
          {...register('first_name')}
        />
        <Input
          label="Last name"
          placeholder="Doe"
          autoComplete="family-name"
          error={errors.last_name?.message}
          required
          {...register('last_name')}
        />
      </div>

      <Input
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        leftAddon={<Mail className="w-4 h-4" />}
        error={errors.email?.message}
        required
        {...register('email')}
      />

      <Input
        label="Phone number"
        type="tel"
        placeholder="+234 800 000 0000"
        autoComplete="tel"
        leftAddon={<Phone className="w-4 h-4" />}
        error={errors.phone?.message}
        {...register('phone')}
      />

      <Input
        label="Password"
        type={showPassword ? 'text' : 'password'}
        placeholder="Min. 8 characters"
        autoComplete="new-password"
        leftAddon={<Lock className="w-4 h-4" />}
        rightAddon={
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-muted-foreground hover:text-foreground transition-colors">
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
        error={errors.password?.message}
        required
        {...register('password')}
      />

      <Input
        label="Confirm password"
        type="password"
        placeholder="Repeat your password"
        autoComplete="new-password"
        leftAddon={<Lock className="w-4 h-4" />}
        error={errors.confirm_password?.message}
        required
        {...register('confirm_password')}
      />

      <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
        {isSubmitting ? 'Creating account...' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="text-[#2563EB] hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </form>
  );
}
