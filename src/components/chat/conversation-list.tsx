'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Plus, Users } from 'lucide-react';
import { cn, timeAgo, truncate } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import type { Profile } from '@/types';

interface ConversationListProps {
  conversations: ConversationItem[];
  currentUserId: string;
  profile: Profile;
}

interface ConversationItem {
  id: string;
  name?: string;
  is_group: boolean;
  last_message_at?: string;
  last_message_preview?: string;
  participants: Array<{
    user_id: string;
    last_read_at?: string;
    user: {
      id: string;
      first_name: string;
      last_name: string;
      avatar_url?: string;
    };
  }>;
}

export function ConversationList({ conversations, currentUserId, profile }: ConversationListProps) {
  const [search, setSearch] = useState('');
  const pathname = usePathname();

  const filtered = conversations.filter(c => {
    if (!search) return true;
    const name = getConversationName(c, currentUserId);
    return name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="w-full md:w-80 lg:w-96 flex flex-col border-r border-border bg-card shrink-0">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-base font-semibold text-foreground">Messages</h1>
          <Link
            href="/dashboard/messages/new"
            className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </Link>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="form-input w-full h-8 pl-8 pr-3 text-xs"
          />
        </div>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted-foreground">No conversations yet</p>
          </div>
        ) : (
          filtered.map(conv => {
            const name = getConversationName(conv, currentUserId);
            const otherParticipant = conv.is_group ? null : conv.participants.find(p => p.user_id !== currentUserId)?.user;
            const isActive = pathname === `/dashboard/messages/${conv.id}`;
            const hasUnread = conv.participants.find(p => p.user_id === currentUserId)?.last_read_at
              ? conv.last_message_at && new Date(conv.last_message_at) > new Date(conv.participants.find(p => p.user_id === currentUserId)!.last_read_at!)
              : !!conv.last_message_at;

            return (
              <Link
                key={conv.id}
                href={`/dashboard/messages/${conv.id}`}
                className={cn(
                  'flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors border-b border-border/50 last:border-0',
                  isActive && 'bg-blue-50 dark:bg-blue-900/10'
                )}
              >
                {conv.is_group ? (
                  <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                ) : otherParticipant ? (
                  <Avatar firstName={otherParticipant.first_name} lastName={otherParticipant.last_name} src={otherParticipant.avatar_url} size="md" />
                ) : null}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={cn('text-sm truncate', hasUnread ? 'font-semibold text-foreground' : 'font-medium text-foreground')}>{name}</span>
                    {conv.last_message_at && (
                      <span className="text-[10px] text-muted-foreground shrink-0 ml-2">{timeAgo(conv.last_message_at)}</span>
                    )}
                  </div>
                  {conv.last_message_preview && (
                    <p className={cn('text-xs mt-0.5 truncate', hasUnread ? 'text-foreground font-medium' : 'text-muted-foreground')}>
                      {truncate(conv.last_message_preview, 40)}
                    </p>
                  )}
                </div>
                {hasUnread && (
                  <div className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                )}
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}

function getConversationName(conv: ConversationItem, currentUserId: string): string {
  if (conv.name) return conv.name;
  if (conv.is_group) return 'Group Chat';
  const other = conv.participants.find(p => p.user_id !== currentUserId)?.user;
  if (other) return `${other.first_name} ${other.last_name}`;
  return 'Conversation';
}
