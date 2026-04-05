import type { Metadata } from 'next';
import { SignupForm } from '@/components/auth/signup-form';

export const metadata: Metadata = {
  title: 'Create Account — EstateOS',
};

export default function SignupPage() {
  return (
    <div className="animate-fade-in-up">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">Create your account</h2>
        <p className="text-muted-foreground mt-1">Join EstateOS and manage your estate smarter</p>
      </div>
      <SignupForm />
    </div>
  );
}
