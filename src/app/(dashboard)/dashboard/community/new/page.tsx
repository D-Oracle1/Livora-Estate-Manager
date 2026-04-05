'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { postSchema, type PostInput } from '@/lib/validations';
import { useAuthStore } from '@/store/auth.store';
import { generateAnonymousAlias } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function NewPostPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(postSchema),
    defaultValues: { visibility: 'estate' as const, is_anonymous: false },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onSubmit = async (data: any) => {
    setError(null);
    if (!user?.estate_id) { setError('Estate not found.'); return; }

    let anonymousAlias: string | null = null;
    if (isAnonymous) {
      // Build alias from apartment info
      const { data: lease } = await supabase
        .from('leases')
        .select('apartment:apartments(unit_number, block:blocks(name))')
        .eq('resident_id', user.id)
        .eq('is_active', true)
        .single();

      const apt = (lease?.apartment as unknown as { unit_number: string; block?: { name: string } } | null);
      anonymousAlias = generateAnonymousAlias(apt?.unit_number ?? 'Unknown', apt?.block?.name);
    }

    const { error: insertError } = await supabase.from('community_posts').insert({
      ...data,
      is_anonymous: isAnonymous,
      anonymous_alias: anonymousAlias,
      estate_id: user.estate_id,
      author_id: user.id,
    });

    if (insertError) { setError(insertError.message); return; }
    router.push('/dashboard/community');
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up">
      <div className="mb-6">
        <Link href="/dashboard/community" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Community
        </Link>
        <h1 className="text-2xl font-bold text-foreground">New Post</h1>
        <p className="text-muted-foreground text-sm mt-1">Share something with your estate community.</p>
      </div>

      <Card>
        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Title (optional)"
            placeholder="Give your post a title..."
            error={errors.title?.message}
            {...register('title')}
          />

          <Textarea
            label="What's on your mind?"
            placeholder="Share updates, concerns, or anything with your neighbors..."
            rows={6}
            error={errors.content?.message}
            required
            {...register('content')}
          />

          <Select
            label="Visibility"
            options={[
              { value: 'estate', label: 'Entire Estate' },
              { value: 'block', label: 'My Block Only' },
              { value: 'public', label: 'Public' },
            ]}
            {...register('visibility')}
          />

          {/* Anonymous toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/30">
            <div>
              <p className="text-sm font-medium text-foreground">Post anonymously</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Your name will be hidden. Post will show as &quot;Resident of Unit X&quot;
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAnonymous(!isAnonymous)}
              className={`relative w-10 h-5 rounded-full transition-colors ${isAnonymous ? 'bg-[#2563EB]' : 'bg-muted-foreground/30'}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${isAnonymous ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={isSubmitting} className="flex-1">
              {isSubmitting ? 'Publishing...' : 'Publish Post'}
            </Button>
            <Link href="/dashboard/community">
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
