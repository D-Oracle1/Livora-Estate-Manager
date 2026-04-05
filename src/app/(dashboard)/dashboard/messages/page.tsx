import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ConversationList } from '@/components/chat/conversation-list';

export const dynamic = 'force-dynamic';

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');

  // Load conversations for current user
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      *,
      participants:conversation_participants(
        user_id,
        last_read_at,
        user:profiles(id, first_name, last_name, avatar_url)
      )
    `)
    .eq('estate_id', profile.estate_id)
    .order('last_message_at', { ascending: false, nullsFirst: false });

  // Filter to only conversations where user is a participant
  const userConversations = (conversations ?? []).filter(c =>
    c.participants?.some((p: { user_id: string }) => p.user_id === user.id)
  );

  return (
    <div className="h-[calc(100vh-9rem)] flex gap-0 -m-6 overflow-hidden">
      <ConversationList
        conversations={userConversations}
        currentUserId={user.id}
        profile={profile}
      />
      <div className="flex-1 hidden md:flex items-center justify-center bg-muted/20 border-l border-border">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-foreground">Select a conversation</p>
          <p className="text-xs text-muted-foreground mt-1">Choose a conversation to start messaging</p>
        </div>
      </div>
    </div>
  );
}
