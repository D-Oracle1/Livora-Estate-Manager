'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, MessageCircle, Trash2, Flag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';

interface CommunityPostActionsProps {
  postId: string;
  likesCount: number;
  commentsCount: number;
  hasLiked: boolean;
  authorId: string;
  currentUserId: string;
  isAdmin: boolean;
}

export function CommunityPostActions({ postId, likesCount, commentsCount, hasLiked: initialLiked, authorId, currentUserId, isAdmin }: CommunityPostActionsProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(likesCount);
  const [isLiking, setIsLiking] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const toggleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);

    const optimisticLiked = !liked;
    setLiked(optimisticLiked);
    setLikes(prev => optimisticLiked ? prev + 1 : Math.max(0, prev - 1));

    if (optimisticLiked) {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: currentUserId });
    } else {
      await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', currentUserId);
    }

    setIsLiking(false);
  };

  const deletePost = async () => {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    await supabase.from('community_posts').delete().eq('id', postId);
    router.refresh();
  };

  const canDelete = authorId === currentUserId || isAdmin;

  return (
    <div className="flex items-center gap-1 w-full">
      <button
        onClick={toggleLike}
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all',
          liked ? 'text-red-500 bg-red-50 dark:bg-red-900/20' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
        )}
      >
        <Heart className={cn('w-3.5 h-3.5 transition-transform', liked && 'fill-current scale-110')} />
        <span>{likes}</span>
      </button>

      <Link
        href={`/dashboard/community/${postId}`}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>{commentsCount}</span>
      </Link>

      <div className="flex-1" />

      {canDelete && (
        <button
          onClick={deletePost}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
