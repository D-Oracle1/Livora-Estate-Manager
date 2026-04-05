import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { timeAgo } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Plus, Heart, MessageCircle, Pin, Megaphone } from 'lucide-react';
import { CommunityPostActions } from '@/components/community/community-post-actions';

export const dynamic = 'force-dynamic';

export default async function CommunityPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');

  const { data: posts } = await supabase
    .from('community_posts')
    .select('*, author:profiles(first_name, last_name, avatar_url, role), block:blocks(name)')
    .eq('estate_id', profile.estate_id)
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(20);

  // Get which posts user has liked
  const { data: userLikes } = await supabase
    .from('post_likes')
    .select('post_id')
    .eq('user_id', user.id);

  const likedPostIds = new Set(userLikes?.map(l => l.post_id) ?? []);

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Community</h1>
          <p className="text-muted-foreground text-sm mt-1">Stay connected with your estate</p>
        </div>
        <Link href="/dashboard/community/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>Post</Button>
        </Link>
      </div>

      {/* Posts */}
      {!posts || posts.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No posts yet</h3>
          <p className="text-sm text-muted-foreground mt-1.5">Be the first to post something to the community.</p>
          <div className="mt-4">
            <Link href="/dashboard/community/new">
              <Button size="sm">Create Post</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(post => {
            const hasLiked = likedPostIds.has(post.id);
            const displayName = post.is_anonymous
              ? (post.anonymous_alias ?? 'Anonymous Resident')
              : `${post.author?.first_name ?? ''} ${post.author?.last_name ?? ''}`.trim();

            return (
              <Card key={post.id} className="p-0 overflow-hidden">
                {/* Post header */}
                <div className="flex items-start gap-3 p-4 pb-3">
                  {post.is_anonymous ? (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center shrink-0">
                      <span className="text-white text-sm font-bold">?</span>
                    </div>
                  ) : (
                    <Avatar
                      firstName={post.author?.first_name ?? ''}
                      lastName={post.author?.last_name ?? ''}
                      src={post.author?.avatar_url}
                      size="sm"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">{displayName}</span>
                      {post.is_announcement && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded-full">
                          <Megaphone className="w-3 h-3" />
                          Announcement
                        </span>
                      )}
                      {post.is_pinned && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                          <Pin className="w-3 h-3" />
                          Pinned
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {post.block ? `Block ${post.block.name} · ` : ''}{timeAgo(post.created_at)}
                    </p>
                  </div>
                </div>

                {/* Post content */}
                <div className="px-4 pb-3">
                  {post.title && <h3 className="text-sm font-semibold text-foreground mb-1">{post.title}</h3>}
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{post.content}</p>
                </div>

                {/* Post footer */}
                <div className="flex items-center gap-1 px-4 py-2.5 border-t border-border">
                  <CommunityPostActions
                    postId={post.id}
                    likesCount={post.likes_count}
                    commentsCount={post.comments_count}
                    hasLiked={hasLiked}
                    authorId={post.author_id}
                    currentUserId={user.id}
                    isAdmin={profile.role === 'admin'}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
